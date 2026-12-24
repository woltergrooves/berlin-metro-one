// Berlin Life — phone/DiscoverPage: the app Discover. What is worth a walk from where you stand, and what you have found so far. A tap shows the way.
// It decides nothing: sights are CityPlay.js, questions and posters Discovery.js, photos, graffiti and courtyards Finds.js, stamps Places.js.
import { screens, esc, back, btn, pocket } from './ui.js';
import { readSection } from '../state/Store.js';
import { SIGHTS } from '../data/discoveries.js';
import { Discovery } from '../city/Discovery.js';

const W = () => globalThis.BerlinWalk3D, far = m => (m < 950 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(1)} km`), NEAR = 6;
/** Everything with a place on the map, the nearest first (without a position: in the order of the lists). */
function things() {
  const w = W(), me = w?.at?.() || null, seen = new Set(readSection('sandbox')?.sights || []), S = SIGHTS.map(s => ({ name: s.name, x: s.x, z: s.z, icon: seen.has(s.name) ? '✓' : '📸', why: 'Sight', done: seen.has(s.name) })), Q = w?.cityOf ? Discovery.questions().map(p => { const [x, z] = w.cityOf(...p.at); return { name: p.name, x, z, icon: p.icon, why: 'Asks you something' }; }) : [];
  const stations = w?.city?.()?.stations.places || [], P = ['Alexanderplatz', 'Hermannplatz', 'Spittelmarkt'].flatMap(n => { const p = stations.find(q => q.n === n); return p ? Discovery.posters(n).map(a => ({ name: a.name, x: p.x, z: p.z, icon: a.icon, why: `At ${n}` })) : []; });
  const by = L => L.map(p => ({ ...p, d: me ? Math.hypot(p.x - me[0], p.z - me[1]) : null })).sort((a, b) => a.d - b.d); return { me, near: by([...S.filter(s => !s.done), ...Q, ...P]), sights: by(S), seen: seen.size };
}
const row = p => `<button class="rw" data-do="way" data-x="${esc(`${p.x}|${p.z}|${p.name}`)}"><span class="av">${p.icon}</span><span><b>${esc(p.name)}</b><small>${esc(p.why)}</small></span>${p.d === null ? '' : `<span class="rt">${far(p.d)}</span>`}</button>`;
const line = (icon, name, n, all) => `<div class="rw"><span class="av">${icon}</span><span><b>${name}</b></span><span class="rt"><b>${n}${all ? ` / ${all}` : ''}</b></span></div>`;
export function page(el) {
  const a = screens(el, {
    home: () => {
      const T = things(), F = globalThis.BerlinFinds, q = Discovery.count(), stamps = Object.keys(readSection('street')?.stamps || {}).length;
      return `<h4>${T.me ? 'Near you' : 'In the city'}</h4>${T.me ? '' : '<p><small>Go up to the street and the nearest comes first.</small></p>'}<div>${T.near.slice(0, NEAR).map(row).join('') || '<div class="cd">You have seen it all. Berlin has not noticed.</div>'}</div>
        <h4>What you found</h4><div>${line('📸', 'Sights', T.seen, SIGHTS.length)}${line('💡', 'Questions', q.done, q.all)}${line('✉️', 'Berlin Stamps', stamps)}${F ? line('📷', 'Old photos', F.count('photo'), F.total('photo')) + line('🎨', 'Graffiti', F.count('graffiti'), F.total('graffiti')) + line('🚪', 'Courtyards', F.count('yard'), F.total('yard')) : ''}</div>${btn('open', 'sights', 'All sights', 'q')}`;
    },
    sights: () => { const T = things(), L = T.sights; return `${back('Discover')}<h3>Sights</h3><h4>Still waiting · ${L.length - T.seen}</h4><div>${L.filter(s => !s.done).map(row).join('') || '<div class="cd">None left.</div>'}</div>${T.seen ? `<h4>Seen · ${T.seen}</h4><div>${L.filter(s => s.done).map(row).join('')}</div>` : ''}`; },
  });
  a.on = { open: (q, x) => q.go(x), way: (_, x) => { const [px, pz, name] = x.split('|'); pocket(); void W()?.goTo?.(+px, +pz, name, { own: true }); } }; a.draw();
}
