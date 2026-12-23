// lists every hand-made landmark: node marks.mjs <repo>
import fs from 'node:fs';
const r = process.argv[2]; const f = [r + '/src/city/CityLandmarks.js']; for (const d of fs.readdirSync(r + '/src/districts', { withFileTypes: true })) if (d.isDirectory()) for (const q of fs.readdirSync(`${r}/src/districts/${d.name}`)) f.push(`${r}/src/districts/${d.name}/${q}`);
for (const p of f) { const s = fs.readFileSync(p, 'utf8'); for (const m of s.matchAll(/\bn: ?(['"`])(.*?)\1, ?x: ?(-?[\d.]+), ?z: ?(-?[\d.]+)/g)) console.log(p.split('/src/')[1], '|', m[2], m[3], m[4]); }
