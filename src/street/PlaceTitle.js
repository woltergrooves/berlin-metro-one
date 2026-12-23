// Berlin Life — PlaceTitle: the name of the place you come to, with a picture of it, at the top in the middle for a few seconds: a Kiez when you cross into it, a sight when you
// stand in front of it. Names: CityMap.hood and SIGHTS (CityPlay.js); lines: src/data/placeLines.js. Shown once per visit, never while you talk or read the map.
// Pictures: public/assets/places/view/<slug>.webp, taken in our own city with tools/city/place_pictures.mjs. A place without one shows only the words.
import { KIEZ as K1, SIGHT as S1, slug } from '../data/placeLines.js';
import { DISTRICT_KIEZ, DISTRICT_SIGHT, DISTRICT_MARKS } from '../districts/index.js';
import { SIGHTS as SIGHTS1 } from '../city/CityPlay.js';
export const KIEZ = { ...K1, ...DISTRICT_KIEZ }, SIGHT = { ...S1, ...DISTRICT_SIGHT }; const SIGHTS = [...SIGHTS1, ...DISTRICT_MARKS.filter(m => DISTRICT_SIGHT[m.n] && !SIGHTS1.some(s => s.name === m.n)).map(m => ({ name: m.n, x: m.x, z: m.z, r: m.near || 45 }))];
const CSS = `#placeTitle{position:fixed;left:50%;top:max(8px,env(safe-area-inset-top));z-index:11850;box-sizing:border-box;width:min(calc(100vw - 16px - env(safe-area-inset-left) - env(safe-area-inset-right)),430px);min-height:92px;display:flex;align-items:stretch;overflow:hidden;border-radius:6px;background:#14171b;color:#fff;box-shadow:0 8px 28px #000a;pointer-events:none;opacity:0;transform:translate(-50%,-14px);transition:opacity .45s,transform .45s;font-family:var(--hudfont,"Helvetica Neue"),Helvetica,Arial,sans-serif}
#placeTitle.on{opacity:1;transform:translate(-50%,0)}#placeTitle img{flex:none;width:42%;object-fit:cover;display:none;-webkit-mask-image:linear-gradient(90deg,#000 78%,#0000);mask-image:linear-gradient(90deg,#000 78%,#0000)}#placeTitle.pic img{display:block}#placeTitle div{flex:1;min-width:0;padding:11px 14px 12px;display:flex;flex-direction:column;justify-content:center;border-top:5px solid #f0c419}#placeTitle:not(.pic) div{text-align:center}#placeTitle.pic div{padding-left:8px;border-image:linear-gradient(90deg,#f0c41900,#f0c419 18%) 1}
#placeTitle b{display:block;font-weight:800;font-size:21px;line-height:1.08;letter-spacing:-.01em;overflow-wrap:break-word;text-wrap:balance}#placeTitle b.long{font-size:17px}#placeTitle span{display:block;margin-top:5px;font-weight:500;font-size:13.5px;line-height:1.3;color:#dfe3e8}#placeTitle span:empty{display:none}
@media (min-width:900px) and (min-height:600px){#placeTitle{width:520px;min-height:128px;top:max(14px,env(safe-area-inset-top))}#placeTitle b{font-size:27px}#placeTitle b.long{font-size:22px}#placeTitle span{font-size:15px}}html.bl-map #placeTitle,html.bl-inside #placeTitle{opacity:0}`;
export class PlaceTitle {
  constructor(hood, sign = null) { this.hood = hood; this.sign = sign; this.t = 0; this.last = ''; this.seen = new Map(); this.until = 0; this.queue = null; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); const e = this.el = document.createElement('div'); e.id = 'placeTitle'; e.innerHTML = '<img alt="" decoding="async"><div><b></b><span></span></div>'; const p = this.pic = e.firstChild; p.onload = () => e.classList.add('pic'); p.onerror = () => e.classList.remove('pic'); document.body.append(e); }
  show(name, line = '', ms = 6200) {
    const [b, s] = this.el.lastChild.children, src = new URL(`/assets/places/view/${slug(name)}.webp`, location.href).href; b.textContent = name; b.className = name.length > 22 ? 'long' : ''; s.textContent = line; if (this.pic.src !== src) { this.el.classList.remove('pic'); this.pic.src = src; }
    this.until = performance.now() + ms; let go = false; const on = () => { if (!go && this.until) { go = true; this.el.classList.add('on'); } }; if (this.el.classList.contains('pic')) on(); else { this.pic.decode?.().then(on, on); setTimeout(on, 900); }   // with the picture, but never waiting long for it
  }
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
