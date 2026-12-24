// Berlin Life — the podcasts about Berlin on the car radio (24 Dec 2026): the newest episodes of the shows in src/systems/CarRadio.js, in one answer.
//   GET /api/pods → { "Berlin Companion": [[title, mp3, seconds], …newest first], … }
// Read from the open feed that every podcast app uses. Only titles and addresses pass through here: the sound goes straight from the makers to your device.
// The list is fixed, so this cannot be used to fetch anything else. Kept at the edge for an hour.
const FEEDS = {
  'Berlin Companion': 'https://rss.buzzsprout.com/1459384.rss', 'History Flakes': 'https://rss.buzzsprout.com/2333641.rss',
  'Radio Spaetkauf': 'https://rss.libsyn.com/shows/124716/destinations/740285.xml',
};
const plain = s => String(s ?? '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]*>/g, ' ').replace(/&#(x?)([0-9a-f]+);/gi, (m, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10))).replace(/&quot;/g, '"').replace(/&apos;/g, '’').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const secs = s => plain(s).split(':').reduce((n, q) => n * 60 + (+q || 0), 0);
/** Episodes in a feed, newest first; trailers and notices (under three minutes) do not count. */
export function episodes(xml) {
  return [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/g)].map(([q]) => ({ title: plain(q.match(/<title>([\s\S]*?)<\/title>/)?.[1]).slice(0, 140), url: plain(q.match(/<enclosure[^>]*\surl="([^"]+)"/)?.[1]).replace(/^http:/, 'https:'), len: secs(q.match(/<itunes:duration>([\s\S]*?)<\/itunes:duration>/)?.[1]), at: Date.parse(plain(q.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1])) || 0 }))
    .filter(e => e.title && e.url.startsWith('https://') && !(e.len && e.len < 180)).sort((a, b) => b.at - a.at).slice(0, 40).map(e => [e.title, e.url, e.len]);
}
export async function GET() {
  const out = {}; await Promise.all(Object.entries(FEEDS).map(async ([k, u]) => { try { const r = await fetch(u, { headers: { 'user-agent': 'BerlinLife/1.0 (+https://berlin-metro-one.vercel.app)' }, signal: AbortSignal.timeout(8000) }), L = r.ok ? episodes(await r.text()) : []; if (L.length) out[k] = L; } catch { /* that one is missing until the next time */ } }));
  const all = Object.keys(out).length === Object.keys(FEEDS).length; return new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=600', 'cdn-cache-control': `public, s-maxage=${all ? 3600 : 60}, stale-while-revalidate=${all ? 86400 : 60}` } });
}
