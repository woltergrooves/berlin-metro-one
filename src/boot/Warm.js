// Berlin Life — Warm: while you are choosing a save, the files that every start needs are fetched already. They go into the memory of the browser (vercel.json keeps them there for ten minutes),
// and whoever asks for them later has them at once. Nothing is unpacked or built here. Six at a time, with a low priority, so that what is on the screen comes first.
const city = n => `/assets/city/${n}`, FACADES = 21;
const LIST = ['/assets/props/street.glb', '/assets/props/cars.glb', '/assets/props/shop.glb', city('index.json'), city('stations.json'), city('lines.json'), city('timetable.json'), city('rails_0.bct'), city('rails_1.json'), city('lights.json'), city('h/cuts.bin'), city('h/dips.bin'), city('tex/g_c.webp'), city('tex/g_n.webp'), city('tex/leaves.webp'),
  ...Array.from({ length: FACADES }, (_, k) => ['c', 'n', 'm'].map(t => city(`tex/f${k}_${t}.webp`))).flat(), city('tex/trees.webp'), city('tex/trees_bare.webp'), '/assets/people/phone_hand.glb'];
export async function warm() {
  if (navigator.connection?.saveData) return; await new Promise(ok => setTimeout(ok, 1200)); const L = [...LIST], next = async () => { for (let u = L.shift(); u; u = L.shift()) try { await (await fetch(u, { priority: 'low', credentials: 'same-origin' })).arrayBuffer(); } catch { return; } }; await Promise.all(Array.from({ length: 6 }, next));
}
