// Berlin Life — KeepClear (30 Dec 2026): what has to stay free in a tile (runs in CityWorker). The map draws fences, walls and building sites straight across carriageways and round
// the real stairs of a station, where our own stairs lie a little differently; whoever walks or drives there was shut out.
//   sunken(x, z)            the A100 below the street (DipMesh.js): road as well
//   road(x, z)              on the carriageway, at least 1.5 m from its edge, or on a crossing that is painted over it
//   pieces(x0, z0, x1, z1)  what is left of a fence: the pieces beside the carriageway and beside the stairs → [[x0, z0, x1, z1] …]
//   specks()                a spot of a few square metres in the middle of the road is road: no kerb to bump over, nothing is put there
// nav = the ground, 1 m per number (1 road, 6 path); stairs = [[x, z, direction, width] …], all in metres from the middle of the tile.
const N = 500, SMALL = 8, STEP = 0.5, ROOM = 1.2, SIDES = [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]], ACROSS = [[4, 0], [0, 4], [2.8, 2.8], [2.8, -2.8]];
/** free = [[x, z, radius] …]: places a district makes itself, no fence or wall of the map stays there. */
export function keepClear(nav, stairs, sunken = null, free = []) {
  const at = (x, z) => { const i = Math.floor(x + 250), j = Math.floor(z + 250); return i < 0 || j < 0 || i >= N || j >= N ? -1 : nav[j * N + i]; };
  const road = (x, z) => { const n = at(x, z); if (sunken && n >= 0 && sunken(x, z)) return true; return n === 1 ? SIDES.every(([a, b]) => at(x + a, z + b) === 1) : n === 6 && ACROSS.some(([a, b]) => at(x + a, z + b) === 1 && at(x - a, z - b) === 1); };
  const S = (stairs || []).map(([x, z, d, w]) => [x, z, Math.cos(d), Math.sin(d), w / 2 + 0.7]);
  /** On the stairs (5.6 m long) or on the 3 m in front of them. */
  const steps = (x, z) => free.some(q => Math.hypot(x - q[0], z - q[1]) < q[2]) || S.some(([a, b, c, s, h]) => { const dx = x - a, dz = z - b, u = dx * c + dz * s; return u > -3 && u < 6.2 && Math.abs(-dx * s + dz * c) < h; });
  return {
    road, steps,
    pieces(x0, z0, x1, z1) {
      const L = Math.hypot(x1 - x0, z1 - z0); if (L < 0.1) return []; const n = Math.max(2, Math.ceil(L / STEP)), bad = new Uint8Array(n + 1), wide = Math.ceil(ROOM / (L / n)); let any = 0;
      for (let i = 0; i <= n; i++) { const f = i / n, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f, r = road(x, z); if (!r && !steps(x, z)) continue; any = 1; const k = r ? wide : 0; for (let q = Math.max(0, i - k); q <= Math.min(n, i + k); q++) bad[q] = 1; }
      if (!any) return [[x0, z0, x1, z1]]; const out = [], P = i => [x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n];
      for (let i = 0, from = -1; i <= n + 1; i++) { const ok = i <= n && !bad[i]; if (ok && from < 0) from = i; if (!ok && from >= 0) { if ((i - 1 - from) * L / n > 0.4) out.push([...P(from), ...P(i - 1)]); from = -1; } } return out;
    },
    specks() {
      const seen = new Uint8Array(N * N), st = []; for (let k = 0; k < N * N; k++) {
        const v = nav[k]; if (seen[k] || v === 1 || v === 3 || v === 4) continue; const list = []; let edge = false; seen[k] = 1; st.push(k);
        while (st.length) { const c = st.pop(), x = c % N, z = c / N | 0; list.push(c); if (!x || !z || x === N - 1 || z === N - 1) { edge = true; continue; } for (const q of [c + 1, c - 1, c + N, c - N]) { if (seen[q]) continue; const w = nav[q]; if (w === 1) continue; if (w === 3 || w === 4) { edge = true; continue; } seen[q] = 1; st.push(q); } }
        if (!edge && list.length <= SMALL) for (const c of list) nav[c] = 1;
      }
    },
  };
}
