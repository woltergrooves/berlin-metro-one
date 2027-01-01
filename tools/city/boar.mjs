// Berlin Life — the wild boar without the city: node tools/city/boar.mjs      after a change to city/CityBoar.js
//   they keep out of the way, a sow with piglets runs at you once and stops, whoever stands still is forgotten, a car never touches one, the same day gives the same sounder
import '../life/stub.mjs'; const { CityBoar } = await import('../../src/city/CityBoar.js'), { season } = await import('../../src/state/Season.js'), THREE = await import('three');
let bad = 0; const ok = (v, t) => { if (!v) { bad++; console.log('✗ ' + t); } }, eye = { x: 0, y: 1.7, z: 0 }, life = { eye, mine: null, stream: { kind: () => 'W', nav: () => 5, free: () => true } }, B = new CityBoar(new THREE.Group(), life), dt = 1 / 30, near = () => Math.min(...B.L.map(q => Math.hypot(q.a.x - eye.x, q.a.z - eye.z)));
const run = (s, v, f) => { for (let i = 0; i < s * 30 && B.L; i++) { eye.z -= v * dt; B.update(dt, 720, false); if (!B.L) return; if (B.L.some(q => !Number.isFinite(q.a.x + q.a.z))) return ok(false, 'lost its place'); f?.(); } };
const month = m => Object.defineProperty(season, 'month', { configurable: true, get: () => m });
for (let k = 1; k < 25; k++) for (const m of [1, 5]) {
  month(m); eye.x = eye.z = 0; B.go(); B.come([0, -30, k]); ok(B.L.length <= 7 && B.L.some(q => q.small) === (m === 5), `month ${m}: piglets`); let least = 99, charge = 0, was = ''; run(40, 1.4, () => { least = Math.min(least, near()); if (B.mood !== was && B.mood === 'charge') charge++; was = B.mood; }); ok(least > 1.2, `${k}: walked through one, ${least.toFixed(1)} m`); ok(charge === (m === 5 && least < 10.5 ? 1 : 0) || m === 5 && charge < 2 && least > 7, `${k}, month ${m}: ${charge} charges, ${least.toFixed(1)} m`);
  eye.x = eye.z = 0; B.go(); B.come([0, -14, k]); B.still = 9; B.was = [0, 0]; let fled = false; run(90, 0, () => { fled ||= B.mood !== 'dig'; }); ok(!fled, `${k}: ran away from somebody who stood still`);
}
const a = B.find(12345, 678, 22), b = B.find(12345, 678, 22); ok(JSON.stringify(a) === JSON.stringify(b), 'not the same twice'); let n = 0; for (let i = 0; i < 400; i++) n += !!B.find(-14000 + (i % 20) * 320, 1200 + Math.floor(i / 20) * 380, 22); ok(n > 40 && n < 240, `${n} of 400 places in the Grunewald at night`); B.go(); ok(!B.L, 'still there');
console.log(`${bad ? '✗' : '✓'} wild boar, ${n / 4}% of the places in the Grunewald at night`); process.exit(bad ? 1 : 0);
