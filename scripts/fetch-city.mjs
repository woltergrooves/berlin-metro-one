// Berlin Life — brings the city tiles (±320 MB) in before the build. They live on the orphan branch `city-tiles` of this repo, so
// that the working branch stays small. `city-tiles.json` pins the exact commit. Skipped when the tiles are already there.
//   node scripts/fetch-city.mjs [--force]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..'), pin = JSON.parse(fs.readFileSync(path.join(root, 'scripts/city-tiles.json'))), dir = path.join(root, 'public/assets/city'), tmp = path.join(root, 'scripts/.city-tmp');
const count = d => { try { return fs.readdirSync(path.join(dir, d)).length; } catch { return 0; } };
const complete = () => count('t2') >= pin.t && count('f2') >= pin.f && count('m') >= pin.m;
if (complete() && !process.argv.includes('--force')) { console.log('[city] tiles are here already'); process.exit(0); }
const git = (...a) => execFileSync('git', a, { cwd: tmp, stdio: ['ignore', 'inherit', 'inherit'] });
fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
console.log(`[city] fetching ${pin.repo}@${pin.sha.slice(0, 7)}`);
git('init', '-q'); git('fetch', '-q', '--depth', '1', pin.repo, pin.sha); git('checkout', '-q', 'FETCH_HEAD');
for (const d of ['t2', 'f2', 'm']) { fs.rmSync(path.join(dir, d), { recursive: true, force: true }); fs.renameSync(path.join(tmp, d), path.join(dir, d)); }
fs.rmSync(tmp, { recursive: true, force: true });
if (!complete()) throw new Error(`[city] tiles incomplete: ${count('t2')}/${pin.t}, ${count('f2')}/${pin.f}, ${count('m')}/${pin.m}`);   // the old site stays live
console.log(`[city] ${count('t2')} tile files, ${count('f2')} skyline files`);
