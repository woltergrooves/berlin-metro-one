// Berlin Life — PlaceTitle: the name of the place you come to, small, next to the little map, for a few seconds: a Kiez every time you cross into it, a sight when you
// stand in front of it. Names: CityMap.hood and SIGHTS (CityPlay.js). Only names: no aerial picture and no funny line (wish of the player, 23 Dec 2026); a work of art
// also says who made it. KIEZ and SIGHT (src/data/placeLines.js, districts) still decide which places count.
import { KIEZ as K1, SIGHT as S1 } from '../data/placeLines.js';
import { DISTRICT_KIEZ, DISTRICT_SIGHT, DISTRICT_MARKS } from '../districts/index.js';
import { SIGHTS as SIGHTS1 } from '../city/CityPlay.js';
export const KIEZ = { ...K1, ...DISTRICT_KIEZ }, SIGHT = { ...S1, ...DISTRICT_SIGHT }; const SIGHTS = [...SIGHTS1, ...DISTRICT_MARKS.filter(m => DISTRICT_SIGHT[m.n] && !SIGHTS1.some(s => s.name === m.n)).map(m => ({ name: m.n, x: m.x, z: m.z, r: m.near || 45 }))];
const CSS = `#placeTitle{position:fixed;right:calc(max(10px,env(safe-area-inset-right)) + var(--mini,132px) + 14px);top:max(10px,env(safe-area-inset-top));z-index:11842;box-sizing:border-box;max-width:180px;padding:7px 11px 8px;border-top:3px solid #f0c419;border-radius:4px;background:#14171be8;color:#fff;box-shadow:0 3px 12px #0008;pointer-events:none;opacity:0;transform:translateX(10px);transition:opacity .3s,transform .3s;font-family:var(--hudfont,"Helvetica Neue"),Helvetica,Arial,sans-serif}
#placeTitle.txt{max-width:290px}#placeTitle.on{opacity:1;transform:none}#placeTitle b{display:block;font-weight:800;font-size:15px;line-height:1.12;text-wrap:balance;overflow-wrap:break-word}#placeTitle span{display:block;margin-top:3px;font-weight:500;font-size:12px;line-height:1.25;color:#dfe3e8}#placeTitle span:empty{display:none}
@media (max-width:760px) and (orientation:portrait){#placeTitle{top:calc(max(8px,env(safe-area-inset-top)) + 92px);max-width:150px}#placeTitle.txt{max-width:calc(100vw - 150px)}}html.bl-map #placeTitle,html.bl-inside #placeTitle:not(.txt){opacity:0}@media (prefers-reduced-motion:reduce){#placeTitle{transition:opacity .3s;transform:none}}`;
export class PlaceTitle {
  constructor(hood, sign = null) { this.hood = hood; this.sign = sign; this.t = 0; this.last = ''; this.seen = new Map(); this.until = 0; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); const e = this.el = document.createElement('div'); e.id = 'placeTitle'; e.innerHTML = '<b></b><span></span>'; document.body.append(e); }
  show(name, line = '', ms = 4200) { const [b, s] = this.el.children; b.textContent = name; s.textContent = line; this.el.classList.toggle('txt', !!line); this.until = performance.now() + ms; this.el.classList.add('on'); clearTimeout(this.off); if (line) this.off = setTimeout(() => { if (performance.now() >= this.until - 60) this.hide(); }, ms); }   // the timer too: update() does not run inside a room
  hide() { this.until = 0; this.el.classList.remove('on'); }
  /** speed in m/s: in a car or on a train only the Kiez, no sights. */
  update(dt, x, z, { quiet = false, fast = false } = {}) {
    const now = performance.now(); if (this.until && (now > this.until || quiet)) this.hide(); if ((this.t += dt) < 0.5) return; this.t = 0; if (quiet || this.until) return;
    if (!fast) for (const s of SIGHTS) if (SIGHT[s.name] && Math.hypot(s.x - x, s.z - z) < s.r && now - (this.seen.get(s.name) ?? -1e9) > 9e5) { this.seen.set(s.name, now); return this.show(s.name); }
    const a = !fast && this.sign?.(x, z); if (a && now - (this.seen.get('a:' + a[0]) ?? -1e9) > 9e5) { this.seen.set('a:' + a[0], now); return this.show(a[0], a[1]); }
    const h = this.hood(x, z); if (!h || h === this.last) { this.next = null; return; } if (this.next !== h) { this.next = h; this.since = now; return; } if (now - this.since < 2500) return;   // really inside, not on the edge
    this.last = h; this.next = null; if (now - (this.seen.get(h) ?? -1e9) < 2e4) return; this.seen.set(h, now); this.show(h);   // every time, only not twice while you walk along the edge
  }
}
