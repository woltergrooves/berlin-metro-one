// Berlin Life — life/poster: the poster of your collective, drawn once for all places where it hangs: the columns (Bar.js), the crates under the viaduct (Night.js), your own wall (roadmap 41).
import { INK, MOTIF } from '../data/nightlife.js';
/** x = 2D context, w × h = the sheet, q = { name, motif, ink }, line = what stands at the bottom */
export function drawPoster(x, w, h, q, line = '') {
  const [bg, ink] = INK[q.ink] || INK[0], k = (MOTIF[q.motif] || MOTIF[0])[0], c = w / 2, m = h * 0.43, R = w * 0.33; x.save(); x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = x.strokeStyle = ink; x.lineWidth = w * 0.022;
  if (k === 'rings') { for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(c + i * w * 0.018, m + i * h * 0.012, R * (0.2 + i * 0.14), i * 0.7, i * 0.7 + 4.7); x.stroke(); } x.beginPath(); x.arc(c, m, R * 0.08, 0, 7); x.fill(); }
  else if (k === 'stairs') for (let i = 0; i < 7; i++) x.fillRect(c - R + i * R * 0.27, m - R * 0.8 + i * R * 0.25, R * 0.36, R * 0.09);
  else if (k === 'moon') { x.beginPath(); x.arc(c, m, R * 0.95, 0, 7); x.fill(); x.fillStyle = bg; for (const s of [-1, 1]) { x.beginPath(); x.arc(c + s * R * 0.34, m, R * 0.14, 0, 7); x.fill(); } x.beginPath(); x.arc(c + R * 0.75, m - R * 0.7, R * 0.62, 0, 7); x.fill(); }
  else { x.beginPath(); x.moveTo(c - R, m); x.quadraticCurveTo(c, m - R * 1.05, c + R, m); x.quadraticCurveTo(c, m + R * 1.05, c - R, m); x.stroke(); x.beginPath(); x.arc(c, m - R * 0.1, R * 0.2, 0, 7); x.fill(); x.fillRect(c - R * 0.08, m, R * 0.16, R * 0.4); }
  x.fillStyle = ink; x.textAlign = 'center'; const W = q.name.toUpperCase().split(' '), L = W.length > 2 ? [W.slice(0, -1).join(' '), W.at(-1)] : W; L.forEach((t, i) => { let s = w * 0.2; do { x.font = `900 ${s}px Impact, Arial`; s *= 0.93; } while (x.measureText(t).width > w * 0.88 && s > 8); x.fillText(t, c, h * (0.79 + i * 0.105), w * 0.92); }); if (line) { x.font = `700 ${w * 0.062}px Arial`; x.fillText(line, c, h * 0.965, w * 0.9); } x.restore();
}
