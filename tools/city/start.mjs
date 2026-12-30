// Berlin Life — does the game start? node tools/city/start.mjs <url> [seconds, 300]      (needs playwright; before every push, on the built game: npx vite build, then python3 -m http.server 4190 in dist)
// Presses New game and waits for 100%. On 30 Dec 2026 one line that read the player before he existed stopped every start at 44%, and no other check saw it.
import { createRequire } from 'node:module';
let chromium; try { ({ chromium } = await import('playwright')); } catch { ({ chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright')); }
const url = process.argv[2], max = +(process.argv[3] || 300), far = !/localhost|127\.0\.0\.1/.test(url), errors = [];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], proxy: far && process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined });
const p = await (await b.newContext({ viewport: { width: 1180, height: 730 }, ignoreHTTPSErrors: far })).newPage(); p.on('pageerror', e => errors.push(String(e.stack || e).slice(0, 600)));
await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForTimeout(6000); await p.mouse.click(590, 400); await p.waitForTimeout(2500); await p.getByRole('button', { name: /new game/i }).first().click({ timeout: 60000, force: true });
let at = ''; for (const end = Date.now() + max * 1000; Date.now() < end && at !== '100%' && !errors.length;) { await p.waitForTimeout(2000); at = await p.evaluate(() => document.querySelector('#boot .tl-ride u')?.textContent || '').catch(() => ''); }
await b.close(); console.log(at === '100%' && !errors.length ? 'start: ok' : `✗ stopped at ${at}\n${errors.join('\n')}`); process.exit(at === '100%' && !errors.length ? 0 : 1);
