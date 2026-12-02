// Walk3D trial (2 Dec 2026): walkable 3D neighbourhood at Kottbusser Tor — exit choice, walking, collisions,
// labels, entrances back to U1/U8, Street View from 3D, other stations unchanged.
// Usage: node kotti3d-test.mjs <url> <outDir> [quality] [hour]
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const [url, outDir, quality = 'midden', hour = '13'] = process.argv.slice(2);
await fs.mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 } });   // iPad landscape
await ctx.addInitScript(q => { try { localStorage.setItem('berlinLife.quality', q); localStorage.setItem('berlin-sv-paid', '0'); } catch {} }, quality);
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e.message || e).slice(0, 300)));
page.on('console', m => { if (m.type() === 'error' && !/CORS|Failed to load resource|maps\.google|googleapis/.test(m.text())) errors.push('[console] ' + m.text().slice(0, 300)); });
let pass = 0, fail = 0;
const check = (name, ok, info = '') => { ok ? pass++ : fail++; console.log(ok ? 'OK  ' : 'FAIL', name, info); };
await page.goto(url);
await page.waitForFunction(() => [...document.querySelectorAll('button')].some(b => /new save/i.test(b.textContent)), null, { timeout: 300000 });
await page.evaluate(() => [...document.querySelectorAll('button')].find(b => /new save/i.test(b.textContent))?.click());
await page.waitForFunction(() => window.BerlinCoreReady === true, null, { timeout: 300000 });
await page.evaluate(() => document.querySelector('#startButton')?.click());
await page.waitForFunction(() => globalThis.__berlinMetroGame?.player, null, { timeout: 200000 });
await page.waitForFunction(() => globalThis.BerlinWalk3D?.status().installed, null, { timeout: 200000 });
await page.waitForTimeout(8000);
await page.evaluate(h => globalThis.BerlinClock?.setHour?.(Number(h)), hour);
const shot = async name => { const s = await page.context().newCDPSession(page); const r = await s.send('Page.captureScreenshot', { format: 'png' }); await fs.writeFile(`${outDir}/${name}.png`, Buffer.from(r.data, 'base64')); await s.detach(); };
const S = (fn, arg) => page.evaluate(fn, arg);
const W = () => S(() => globalThis.BerlinWalk3D.status());
const flags = () => S(() => { const p = globalThis.__berlinMetroGame.player; return { walk: !!p.__walk3d, line: p.__line, st: p.__lineStation, u8: p.__u8FullStation, street: !!p.__streetMode, y: Math.round(p.position.y * 10) / 10 }; });
const kotti = await S(() => globalThis.BerlinLines.U1.stations.findIndex(s => s.id === 'kottbusser-tor' && !s.shared));
const look = (yaw, pitch = 0) => S(([y, q]) => { const p = globalThis.__berlinMetroGame.player; p.yaw = y; p.pitch = q; }, [yaw, pitch]);
const walk = async (ms, key = 'KeyW') => { await page.keyboard.down(key); await page.waitForTimeout(ms); await page.keyboard.up(key); await page.waitForTimeout(300); };

// 1. U1 Kottbusser Tor → Ausgang → choice.
await S(i => globalThis.BerlinLines.U1.enter(i), kotti); await page.waitForTimeout(2500);
await S(i => globalThis.BerlinLines.U1.exit(i), kotti); await page.waitForTimeout(1500);
check('U1 exit Kottbusser Tor → choice 3D / Street View', await S(() => !!document.querySelector('#walk3dChoice .a')));
await shot('k1_choice');
await S(() => document.querySelector('#walk3dChoice .a').click());
await page.waitForFunction(() => globalThis.BerlinWalk3D.status().active, null, { timeout: 120000 });
await page.waitForTimeout(4000);
let w = await W(), f = await flags();
check('3D neighbourhood built and active', w.built && f.walk && !f.line && !f.street, JSON.stringify({ w: { ms: w.buildMs, segs: w.segments, at: w.at, draw: w.draw }, f }));
check('arrived near U1 entrance A', Math.hypot(w.at[0] - 45, w.at[1] - 1) < 12, JSON.stringify(w.at));
check('top bar with Street View / U-Bahn', await S(() => getComputedStyle(document.querySelector('#walk3dBar')).display === 'flex'));
check('HUD: Kottbusser Tor · 3D', await S(() => /3D/.test(document.querySelector('#trainStatus')?.textContent || '')), await S(() => document.querySelector('#trainStatus')?.textContent));
const draw = await S(() => { const r = globalThis.__berlinMetroGame.renderer.info.render; return { calls: r.calls, tris: r.triangles }; });
console.log('render', JSON.stringify(draw));
await shot('k2_arrival');

// 2. Views: the square + NKZ (north), the Hochbahn (east), Adalbertstraße under the NKZ.
await S(() => globalThis.BerlinWalk3D.teleport(-22, 8)); await look(0.05, 0.12); await page.waitForTimeout(2500); await shot('k3_square_north_nkz');
await S(() => globalThis.BerlinWalk3D.teleport(-30, 6)); await look(-Math.PI / 2 + 0.15, 0.18); await page.waitForTimeout(2500); await shot('k4_hochbahn_east');
await S(() => globalThis.BerlinWalk3D.teleport(70, -40)); await look(0.0, 0.25); await page.waitForTimeout(2500); await shot('k5_adalbertstrasse_nkz');
w = await W(); check('shop/café names near you', w.labels > 0, 'labels ' + w.labels);
await S(() => globalThis.BerlinWalk3D.teleport(-45, 75)); await look(-2.6, 0.08); await page.waitForTimeout(2500); await shot('k6_kottbusser_strasse');

// 3. Walking + collisions: walk straight into a building wall, never end up inside.
const probe = await S(() => {
  // A big ground-floor building, a point 2.5 m outside the middle of its longest edge, facing the wall.
  const g = globalThis.__berlinMetroGame, B = globalThis.BerlinWalk3D;
  return fetch('/assets/walk/kottbusser-tor.json').then(r => r.json()).then(pack => {
    let best = null;
    for (const b of pack.b) {
      if (b[1] > 22 || b[0] < 100) continue;
      const p = []; for (let i = 3; i + 1 < b.length; i += 2) p.push([b[i] / 10, b[i + 1] / 10]);
      if (Math.hypot(...p[0]) > 120) continue;
      let cx = 0, cz = 0; for (const [x, z] of p) { cx += x; cz += z; } cx /= p.length; cz /= p.length;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], c = p[(i + 1) % p.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]);
        if (L > 14 && (!best || L > best.L)) {
          const mx = (a[0] + c[0]) / 2, mz = (a[1] + c[1]) / 2; let nx = -(c[1] - a[1]) / L, nz = (c[0] - a[0]) / L;
          if (nx * (mx - cx) + nz * (mz - cz) < 0) { nx = -nx; nz = -nz; }
          best = { L, poly: p, x: mx + nx * 2.5, z: mz + nz * 2.5, yaw: Math.atan2(nx, nz) };   // facing −n = into the wall
        }
      }
    }
    return best;
  });
});
await S(b => globalThis.BerlinWalk3D.teleport(b.x, b.z), probe); await look(probe.yaw, 0);
let a = (await W()).at, bl0 = (await W()).blocked; await walk(15000); let b = (await W()).at;
const inside = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > pt[1]) !== (zj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - zi) / (zj - zi) + xi) c = !c; } return c; };
check('walking forward moves you', Math.hypot(b[0] - a[0], b[1] - a[1]) > 1.2, JSON.stringify({ a, b }));
{ const bl = (await W()).blocked - bl0; check('a wall stops you (blocked, not inside the building)', bl > 0 && !inside(b, probe.poly), JSON.stringify({ b, bl })); }
await shot('k7_wall');

// 4. Night: lit windows and lamps.
await S(() => globalThis.BerlinClock?.setHour?.(22)); await S(() => globalThis.BerlinWalk3D.teleport(-22, 8)); await look(0.05, 0.12); await page.waitForTimeout(4000); await shot('k8_night');
await S(h => globalThis.BerlinClock?.setHour?.(Number(h)), hour); await page.waitForTimeout(1500);

// 5. Into a U8 entrance → U8 platform Kottbusser Tor.
const ents = await S(() => globalThis.BerlinWalk3D.entrances().map(e => ({ ref: e.ref, line: e.line, at: e.at, yaw: e.yaw })));
check('10 U-Bahn entrances (A–K)', ents.length === 10, ents.map(e => e.ref + e.line).join(' '));
const E = ents.find(e => e.ref === 'E');
await S(e => { const B = globalThis.BerlinWalk3D; B.teleport(e.at[0] - Math.cos(e.yaw) * 2.6, e.at[1] - Math.sin(e.yaw) * 2.6); }, E);
await look(Math.atan2(-Math.cos(E.yaw), -Math.sin(E.yaw)));
await shot('k9_u8_entrance');
await walk(5000); await page.waitForTimeout(1500);
f = await flags();
check('U8 entrance E → U8 platform Kottbusser Tor', !f.walk && f.u8 === 18, JSON.stringify(f));
await shot('k10_u8_platform');

// 6. U8 exit (Street View context) → choice → 3D (arrive at E) → U1 entrance A → U1 platform.
await S(() => globalThis.__berlinMetroGame.__allStreetOverlay.open({ line: 'U8', name: 'Kottbusser Tor', returnKind: 'u8', index: 18 })); await page.waitForTimeout(1000);
check('U8 exit → choice', await S(() => !!document.querySelector('#walk3dChoice')));
await S(() => document.querySelector('#walk3dChoice .a').click());
await page.waitForFunction(() => globalThis.BerlinWalk3D.status().active, null, { timeout: 60000 }); await page.waitForTimeout(1500);
w = await W(); check('from the U8 you arrive at entrance E', Math.hypot(w.at[0] - 1, w.at[1] + 45) < 12, JSON.stringify(w.at));
const A = ents.find(e => e.ref === 'A');
await S(e => globalThis.BerlinWalk3D.teleport(e.at[0] - Math.cos(e.yaw) * 2.6, e.at[1] - Math.sin(e.yaw) * 2.6), A);
await look(Math.atan2(-Math.cos(A.yaw), -Math.sin(A.yaw)));
await walk(5000); await page.waitForTimeout(2000);
f = await flags();
check('U1 entrance A → U1 platform Kottbusser Tor', !f.walk && f.line === 'U1' && f.st === kotti, JSON.stringify(f));

// 7. Street View from 3D at the current spot; closing it brings you back to the station.
await S(i => globalThis.BerlinLines.U1.exit(i), kotti); await page.waitForTimeout(800);
await S(() => document.querySelector('#walk3dChoice .a').click());
await page.waitForFunction(() => globalThis.BerlinWalk3D.status().active, null, { timeout: 60000 }); await page.waitForTimeout(1000);
await S(() => document.querySelector('#walk3dBar .sv').click()); await page.waitForTimeout(2500);
f = await flags(); const sv = await S(() => globalThis.__berlinMetroGame.__allStreetOverlay.context);
check('Street View button → Street View at your spot', f.street && !f.walk && Math.abs(sv.lat - 52.499) < 0.002 && Math.abs(sv.lng - 13.418) < 0.003, JSON.stringify({ f, lat: sv?.lat, lng: sv?.lng }));
await S(() => globalThis.__berlinMetroGame.__allStreetOverlay.close()); await page.waitForTimeout(2000);
f = await flags(); check('back from Street View → U1 platform', !f.street && f.line === 'U1' && f.st === kotti, JSON.stringify(f));

// 8. "Stay in the station" and Street View choice; other stations: no choice.
await S(i => globalThis.BerlinLines.U1.exit(i), kotti); await page.waitForTimeout(800);
await S(() => document.querySelector('#walk3dChoice .c').click()); await page.waitForTimeout(1500);
f = await flags(); check('"Stay in the station" → still on the U1 platform', !f.street && !f.walk && f.line === 'U1', JSON.stringify(f));
await S(i => globalThis.BerlinLines.U1.exit(i), kotti); await page.waitForTimeout(800);
await S(() => document.querySelector('#walk3dChoice .b').click()); await page.waitForTimeout(1500);
f = await flags(); check('choice Street View → Street View as before', f.street && !f.walk, JSON.stringify(f));
await S(() => globalThis.__berlinMetroGame.__allStreetOverlay.close()); await page.waitForTimeout(1500);
const gb = await S(() => globalThis.BerlinLines.U1.stations.findIndex(s => s.id === 'goerlitzer-bahnhof'));
await S(i => globalThis.BerlinLines.U1.enter(i), gb); await page.waitForTimeout(1500);
await S(i => globalThis.BerlinLines.U1.exit(i), gb); await page.waitForTimeout(1500);
f = await flags(); check('Görlitzer Bahnhof: no choice, straight to Street View', f.street && !(await S(() => !!document.querySelector('#walk3dChoice'))), JSON.stringify(f));
await S(() => globalThis.__berlinMetroGame.__allStreetOverlay.close()); await page.waitForTimeout(1000);

// 9. GOD teleport away while walking in 3D → walk mode ends.
await S(() => globalThis.BerlinWalk3D.enter('U8')); await page.waitForTimeout(1500);
await S(() => globalThis.BerlinGodTeleport?.teleport?.('U9', 3)); await page.waitForTimeout(2500);
f = await flags(); check('GOD teleport away ends 3D walking', !f.walk && f.line === 'U9', JSON.stringify(f));
check('no errors', errors.length === 0, errors.slice(0, 5).join(' | '));
console.log(`\n${pass} OK, ${fail} FAIL`);
console.log('done');
await browser.close();
