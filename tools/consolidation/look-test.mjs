// Look & life (22 Dec 2026): people on every kind of line, boarding, David, Kotti street life, a Späti you can buy in, HUD.
// Usage: node look-test.mjs <url>      (± 5 min headless; small window on purpose)
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: 480, height: 300 } }); await c.addInitScript(() => { try { localStorage.setItem('berlinLife.quality', 'laag'); localStorage.setItem('berlin-sv-paid', '0'); } catch {} });
const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); let ok = 0, bad = 0; const check = (n, v, i = '') => { v ? ok++ : bad++; console.log(v ? 'OK  ' : 'FAIL', n, i); }, S = (f, a) => p.evaluate(f, a), wait = ms => p.waitForTimeout(ms);
await p.goto(process.argv[2]); const btn = () => [...document.querySelectorAll('button')].find(b => /new game/i.test(b.textContent));
await p.waitForFunction(() => [...document.querySelectorAll('button')].some(b => /new game/i.test(b.textContent)), null, { timeout: 300000 }); await S(() => [...document.querySelectorAll('button')].find(b => /new game/i.test(b.textContent)).click());
await p.waitForFunction(() => window.BerlinCoreReady === true, null, { timeout: 300000 }); await S(() => document.querySelector('#startButton').click()); await p.waitForFunction(() => globalThis.BerlinWalk3D?.status().installed && globalThis.BerlinDev?.Crowd, null, { timeout: 300000 }); await wait(9000);
await S(() => BerlinDev?.Clock.setHour(17));
let s = await S(() => BerlinDev?.Crowd.status()); check('13 people models, no errors', s.models.length >= 13 && !s.errors.length, JSON.stringify(s.errors)); check('U2 Alexanderplatz has visible people', s.live > 5, s.live);
check('David: figure with scarf and lights', await S(() => !!__berlinMetroGame.scene.getObjectByName('HoffOutfit')));
check('no photo of a real face in the scene', await S(() => !__berlinMetroGame.scene.getObjectByName('HasselhoffRealFace')));
await S(() => BerlinDev?.GodTeleport.teleport('U8', 18)); await wait(5000); check('U8 platform has people', (await S(() => { let n = 0; __berlinMetroGame.scene.traverse(o => { if (o.isSkinnedMesh && o.visible) n++; }); return n; })) > 4);
await S(() => BerlinLines.U7.enter(11)); let cr = null; for (let i = 0; i < 26; i++) { await wait(4000); cr = await S(() => BerlinLines.U7.status().crowd); if (cr.boarded > 0 && cr.alighted > 0) break; }
check('U7: people wait, board and get off', cr.boarded > 0 && cr.alighted > 0, JSON.stringify(cr));
await S(() => BerlinWalk3D.enter()); await wait(9000); let w = await S(() => BerlinWalk3D.status()); check('Kotti: passers-by, cars, signs', w.life?.people > 3 && w.life?.cars > 40 && w.life?.signs > 60, JSON.stringify(w.life));
check('houses have real heights (< 80 m)', await S(() => { let m = 0; __berlinMetroGame.scene.getObjectByName('G4_Buildings_Modern').geometry.computeBoundingBox(); m = __berlinMetroGame.scene.getObjectByName('G4_Buildings_Modern').geometry.boundingBox.max.y; return m > 15 && m < 80; }));
const a0 = await S(() => BerlinWalk3D.life().cars.map(c => c.s)); await wait(5000); check('traffic moves', await S(a => BerlinWalk3D.life().cars.some((c, i) => Math.abs(c.s - a[i]) > 1), a0));
await S(() => { const d = BerlinWalk3D.life().doors.find(d => d.kind === 'spati'); BerlinWalk3D.teleport(d.x + Math.sin(d.yaw) * 1.6, d.z + Math.cos(d.yaw) * 1.6); }); await wait(2500);
check('button at the Späti door', await S(() => /Go in/.test(document.querySelector('#walk3dGo').textContent))); await S(() => document.querySelector('#walk3dGo').click()); await wait(3500); check('inside the Späti', await S(() => BerlinWalk3D.status().inside));
await S(() => { const q = __berlinMetroGame.player.position; q.x = -3000.4; q.z = -8998.8; }); await wait(2500); await S(() => document.querySelector('#walk3dGo').click()); await wait(2000);
const before = await S(() => __berlinMetroGame.metroEconomy.balanceCents); await S(() => document.querySelector('#bls-sheet [data-buy="mate"]')?.click()); await wait(800); const after = await S(() => __berlinMetroGame.metroEconomy.balanceCents); check('buying a Club-Mate costs €2.20', before - after === 220, `${before} → ${after}`);
await S(() => BerlinStreet.closeShop()); await S(() => BerlinWalk3D.goOutside()); await wait(1500); check('back outside', await S(() => !BerlinWalk3D.status().inside && BerlinWalk3D.status().active));
check('real objects loaded (stations, street, cars)', await S(() => { const q = BerlinDev?.Props.status(); return !q.errors.length && ['station', 'street', 'cars'].every(n => q.sets.includes(n)); }), JSON.stringify(await S(() => BerlinDev?.Props.status()))); check('Kotti: surveyed roofs', await S(() => !!__berlinMetroGame.scene.getObjectByName('G4_RealRoofs'))); check('footsteps: recording there', await S(async () => (await fetch('/assets/sound/steps.mp3')).ok));
check('HUD: one wallet, departure board', await S(() => getComputedStyle(document.querySelector('#p34-eco')).display === 'none' && !!document.querySelector('#dfiV1')));
check('no page errors', !errs.length, errs.slice(0, 3).join(' | ')); console.log(`\n${ok} OK, ${bad} FAIL`); await b.close(); process.exit(bad ? 1 : 0);
