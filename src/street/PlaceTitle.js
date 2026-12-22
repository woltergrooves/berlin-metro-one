// Berlin Life — PlaceTitle: the name of the place you come to, low on the left, for a few seconds: a Kiez when you cross into it, a sight when you
// stand in front of it. Names: CityMap.hood and SIGHTS (CityPlay.js); lines: src/data/placeLines.js. Shown once per visit, never while you talk or read the map.
import { KIEZ as K1, SIGHT as S1 } from '../data/placeLines.js';
import { DISTRICT_KIEZ, DISTRICT_SIGHT, DISTRICT_MARKS } from '../districts/index.js';
import { SIGHTS as SIGHTS1 } from '../city/CityPlay.js';
export const KIEZ = { ...K1, ...DISTRICT_KIEZ }, SIGHT = { ...S1, ...DISTRICT_SIGHT }; const SIGHTS = [...SIGHTS1, ...DISTRICT_MARKS.filter(m => DISTRICT_SIGHT[m.n] && !SIGHTS1.some(s => s.name === m.n)).map(m => ({ name: m.n, x: m.x, z: m.z, r: m.near || 45 }))];
const CSS = `#placeTitle{position:fixed;left:max(18px,env(safe-area-inset-left));bottom:calc(env(safe-area-inset-bottom,0px) + 34px);z-index:24;max-width:min(430px,62vw);color:#fff;pointer-events:none;opacity:0;transform:translateY(8px);transition:opacity .7s,transform .7s;text-shadow:0 1px 3px #000b,0 0 18px #0008;font-family:"Helvetica Neue",Helvetica,Arial,sans-serif}
#placeTitle.on{opacity:1;transform:none}#placeTitle i{display:block;width:34px;height:5px;background:#f0c419;margin-bottom:9px}#placeTitle b{display:block;font-weight:800;font-size:clamp(25px,4.4vw,38px);line-height:1.04;letter-spacing:-.01em}#placeTitle span{display:block;margin-top:6px;font-weight:500;font-size:clamp(14px,1.9vw,17px);line-height:1.3}
@media (pointer:coarse){#placeTitle{bottom:calc(env(safe-area-inset-bottom,0px) + 232px)}}@media (pointer:coarse) and (max-height:460px){#placeTitle{bottom:auto;top:96px}}html.bl-map #placeTitle,html.bl-inside #placeTitle{opacity:0}`;
export class PlaceTitle {
  constructor(hood, sign = null) { this.hood = hood; this.sign = sign; this.t = 0; this.last = ''; this.seen = new Map(); this.until = 0; this.queue = null; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); const e = this.el = document.createElement('div'); e.id = 'placeTitle'; e.innerHTML = '<i></i><b></b><span></span>'; document.body.append(e); }
  show(name, line = '', ms = 5200) { this.el.children[1].textContent = name; this.el.children[2].textContent = line; this.el.classList.add('on'); this.until = performance.now() + ms; }
  hide() { this.until = 0; this.el.classList.remove('on'); }
  /** speed in m/s: in a car or on a train only the Kiez, no sights. */
  update(dt, x, z, { quiet = false, fast = false } = {}) {
    const now = performance.now(); if (this.until && (now > this.until || quiet)) this.hide(); if ((this.t += dt) < 0.5) return; this.t = 0; if (quiet || this.until) return;
    if (!fast) for (const s of SIGHTS) if (SIGHT[s.name] && Math.hypot(s.x - x, s.z - z) < s.r && now - (this.seen.get(s.name) ?? -1e9) > 9e5) { this.seen.set(s.name, now); return this.show(s.name, SIGHT[s.name]); }
    const a = !fast && this.sign?.(x, z); if (a && now - (this.seen.get('a:' + a[0]) ?? -1e9) > 9e5) { this.seen.set('a:' + a[0], now); return this.show(a[0], a[1]); }
    const h = this.hood(x, z); if (!h || h === this.last) { this.next = null; return; } if (this.next !== h) { this.next = h; this.since = now; return; } if (now - this.since < 2500) return;   // really inside, not on the edge
    this.last = h; this.next = null; if (now - (this.seen.get(h) ?? -1e9) < 4e5) return; this.seen.set(h, now); this.show(h, KIEZ[h] || '');
  }
}
