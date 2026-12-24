// Berlin Life — what is on the radio now (23 Dec 2026): for every station of src/systems/CarRadio.js the song and the programme of this moment, in one answer.
//   GET /api/now → { t, s: { "radioeins": { song: "Artist – Title", show: "Programme" }, … } }
// Only what the broadcasters themselves say: the text inside their stream (ICY), the "now playing" of their player, or their programme page.
// The answer is kept at the edge for 25 seconds, so however many people listen, the broadcasters are asked at most twice a minute.
const UA = { 'user-agent': 'BerlinLife/1.0 (+https://berlin-metro-one.vercel.app)' }, RBB = id => `https://dispatcher.rndfnk.com/rbb/${id}/live/mp3/mid`;
const get = (u, ms = 4500, h = {}) => fetch(u, { headers: { ...UA, ...h }, signal: AbortSignal.timeout(ms) }), json = async (u, ms) => (await get(u, ms)).json(), text = async (u, ms) => (await get(u, ms)).text();
const plain = s => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/&quot;|&#34;/g, '"').replace(/&#0?39;|&apos;/g, '’').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
/** LOUD NAMES in ordinary letters. */
const calm = s => (s.length > 4 && s === s.toUpperCase() && /[A-Z]/.test(s) ? s.toLowerCase().replace(/(^|[\s(\-/&."“])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()) : s), song = (a, t) => { a = calm(plain(a)); t = calm(plain(t)); return a && t ? `${a} – ${t}` : t || a; };

/** The text a stream carries along with the music. */
async function icy(url) {
  const r = await get(url, 6000, { 'icy-metadata': '1' }), n = +r.headers.get('icy-metaint'), rd = r.body.getReader(); if (!n) { rd.cancel().catch(() => {}); return ''; } const out = []; let len = 0; const need = () => Buffer.concat(out);
  try { for (let round = 0, at = n; round < 6; round++) { while (len <= at) { const { value, done } = await rd.read(); if (done) return ''; out.push(value); len += value.length; if (len > 4e5) return ''; } const L = need()[at] * 16; if (!L) { at += n + 1; continue; } while (len < at + 1 + L) { const { value, done } = await rd.read(); if (done) return ''; out.push(value); len += value.length; } const raw = need().subarray(at + 1, at + 1 + L), u = raw.toString('utf8'), s = u.includes('\ufffd') ? raw.toString('latin1') : u; return s.match(/StreamTitle='([\s\S]*?)';/)?.[1] || ''; } return ''; } finally { rd.cancel().catch(() => {}); }
}
/** "Artist - Title" and „Title“ von Artist are songs; anything else is what is being said, or the programme. */
const read = s => { s = plain(s); let m = s.match(/^["„“»]?(.+?)["“”«]? von (.+)$/); if (m) return { song: song(m[2], m[1]) }; m = s.match(/^(.+?) [-–] (.+)$/); return m ? { song: song(m[1], m[2]) } : s ? { show: s } : {}; };
const ICY = (u, no) => async () => { const s = await icy(u); return no?.test(s) ? {} : read(s); };
const SABC = k => async () => { const d = await json(`https://api.streamabc.net/metadata/channel/${k}.json`); return { song: song(d.artist, d.song) }; };
const LOVE = (host, id) => async () => { const d = await json(`https://${host}`), v = Object.values(d).find(x => x.station_id === id); return v ? { song: song(v.artist_name, v.song_title) } : {}; };
const FLUX = id => async () => { const d = (await json(`https://fluxmusic.api.radiosphere.io/channels/${id}/current-track`)).trackInfo; return { song: song(d?.artistCredits, d?.title) }; };
const both = (...f) => async () => { const r = await Promise.allSettled(f.map(q => q())); return Object.assign({}, ...r.reverse().filter(q => q.status === 'fulfilled').map(q => Object.fromEntries(Object.entries(q.value).filter(([, v]) => v)))); };
const RBBSHOW = b => async () => { const h = await text(`https://www.${b}.de/livestream/index.htm/SSI=true/box=1/module=livestream%21middleColumnList.html`), t = plain(h.match(/manualteasertitle">([\s\S]*?)<\/span>/)?.[1]); return t ? { show: t } : {}; };
// The day programme of Deutschlandfunk is a big page: once per copy of this function and per half hour.
const pages = new Map(); const DLF = site => async () => { let p = pages.get(site); if (!p || Date.now() - p.t > 18e5) { const h = (await text(`https://www.${site}.de/programm`, 8000)).replace(/&quot;/g, '"').replace(/\\u002F/g, '/'), L = [...h.matchAll(/"startDateRaw":"([^"]+)"/g)].map(m => { const near = h.slice(Math.max(0, m.index - 1500), m.index + 1500), k = 1500 - Math.max(0, 1500 - m.index), T = [...near.matchAll(/"(?:title|name|headline)":"([^"]{3,120})"/g)].sort((a, b) => Math.abs(a.index - k) - Math.abs(b.index - k))[0]; return [Date.parse(m[1]), plain(T?.[1])]; }).filter(q => q[0] && q[1]).sort((a, b) => a[0] - b[0]); pages.set(site, p = { t: Date.now(), L }); } const now = Date.now(), q = p.L.filter(v => v[0] <= now).at(-1); return q && now - q[0] < 4 * 36e5 ? { show: q[1] } : {}; };
const S = {
  radioeins: ICY(RBB('radioeins')),
  Fritz: ICY(RBB('fritz')),
  FluxFM: FLUX('7efc3ff2-4804-431f-aaa9-7d1f8a7727c7'),
  'STAR FM': SABC('30_vqtea82nbeon_wvxg'),
  'KISS FM': LOVE('top-stream-service.loverad.io/v1/kiss', 3),
  'JAM FM': SABC('jamfm-live'),
  bigFM: SABC('atsw_rkvh6tuyus_ltun'),
  COSMO: ICY('https://dispatcher.rndfnk.com/wdr/cosmo/live/mp3/128/stream.mp3'),
  'Metropol FM': SABC('77_8dsw7gc1qgz6_lc0t'),
  'Berliner Rundfunk': LOVE('top-stream-service.loverad.io/v1/br', 5),
  'rbb 88.8': both(RBBSHOW('rbb888'), ICY(RBB('rbb888'))),
  'Antenne Brandenburg': both(RBBSHOW('antennebrandenburg'), ICY(RBB('antennebrandenburg'))),
  ElektroFlux: SABC('flx_electro'),
  'Cashmere Radio': async () => { const d = await json('https://cashmereradio.airtime.pro/api/live-info-v2'); return { show: plain(d.shows?.current?.name) }; },
  'Refuge Worldwide': async () => ({ show: plain((await json('https://public.radio.co/stations/s3699c5e49/status')).current_track?.title) }),
  JazzRadio: ICY('https://stream.jazzradio.net/s/0b114127-f311-4cd5-a820-72ab7a2543ae/radio.mp3'),
  'rbb24 Inforadio': async () => { const r = await both(RBBSHOW('inforadio'), async () => ({ item: plain(await icy(RBB('inforadio'))) }))(); return { show: r.show, song: r.item }; },
  'Deutschlandfunk Kultur': both(DLF('deutschlandfunkkultur'), ICY('https://st02.sslstream.dlf.de/dlf/02/128/mp3/stream.mp3')),
  'BBC World Service': async () => ({ show: plain((await json('https://rms.api.bbc.co.uk/v2/broadcasts/latest?service=bbc_world_service&on_air=now')).data?.[0]?.programme?.titles?.primary) }),
};
/** A stream that only says its own name says nothing. */
const flat = v => v.toLowerCase().replace(/vom rbb|berlin|live|radio(?=\s|$)|[^a-z0-9äöüß]/g, ''), itself = (v, k) => { const f = flat(v); return !f || /^(www\.|https?:)/i.test(v) || f === flat(k) || f === k.toLowerCase().replace(/[^a-z0-9äöüß]/g, ''); };
export async function GET() {
  const s = {}; await Promise.all(Object.entries(S).map(async ([k, f]) => { try { const r = await f(), o = {}; for (const q of ['song', 'show']) if (r[q] && !itself(r[q], k)) o[q] = r[q].slice(0, 110); if (o.show && o.show === o.song) delete o.song; if (o.song || o.show) s[k] = o; } catch { /* that one stays silent */ } }));
  return new Response(JSON.stringify({ t: Date.now(), s }), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=20', 'cdn-cache-control': 'public, s-maxage=25, stale-while-revalidate=180' } });
}
