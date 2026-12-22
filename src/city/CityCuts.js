// Berlin Life — CityCuts (22 Dec 2026): where the railway runs below the street (Ringbahn, U3 in the south-west, long-distance lines).
// Data: public/assets/city/h/cuts.bin (tools/city/build_cuts.py). Used by the main thread (trains, tracks) and by CityWorker (hole in the ground, slopes).
const n = 127, tiles = new Map(); let ready = null, bytes = null;
export const Cuts = {
  load(url) { return (ready ||= fetch(url).then(r => { if (!r.ok) throw new Error('cuts ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(); }).then(b => { const h = new DataView(b).getUint32(0, true), m = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, h))); bytes = new Uint8Array(b, 4 + h); for (const [k, i] of Object.entries(m.t)) tiles.set(k, i * n * n); return true; }).catch(e => { console.warn('[City] cuts', e); return false; })); },
  has: (i, j) => tiles.has(i + '_' + j),
  /** Depth below the street in metres (0 or negative) at a spot in city metres. */
  at(x, z) {
    if (!bytes) return 0; const i = Math.floor(x / 500), j = Math.floor(z / 500), o = tiles.get(i + '_' + j); if (o === undefined) return 0;
    const gx = (x - i * 500 + 2) / 4, gz = (z - j * 500 + 2) / 4, a = Math.floor(gx), b = Math.floor(gz), f = gx - a, g = gz - b, q = o + b * n + a, D = k => bytes[k] & 127; return -((D(q) * (1 - f) + D(q + 1) * f) * (1 - g) + (D(q + n) * (1 - f) + D(q + n + 1) * f) * g) / 10;
  },
  /** Is there a track within about 6 m? */
  track(x, z) { const i = Math.floor(x / 500), j = Math.floor(z / 500), o = tiles.get(i + '_' + j); return o !== undefined && bytes[o + Math.round((z - j * 500 + 2) / 4) * n + Math.round((x - i * 500 + 2) / 4)] > 127; },
};
export const DEEP = -0.15;   // from here the ground is open
