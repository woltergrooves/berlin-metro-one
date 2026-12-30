// Berlin Life — life/board: what hangs in your staircase, drawn on a canvas: the ten bells and the board with notes (rooms.js), and the little box with the window (Bare.js, roadmap 24).
import { BELLS } from '../data/house.js';

const fits = (x, t, w, s, font = 'Arial', min = 14) => { do { x.font = `700 ${s}px ${font}`; s -= 2; } while (x.measureText(t).width > w && s > min); };
/** The board with the bells: names: what stands on them now, tape: a strip under yours, glue: where one has been, before: the title of the life before yours. */
export function bells(x, w, h, { names = BELLS, tape = '', glue = false, krone = false, before = '' } = {}) {
  x.fillStyle = '#c9a24b'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a5f22'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  names.forEach((n, i) => { const y = 52 + i * 65, mine = i === names.length - 1; x.fillStyle = !n ? '#dcc489' : mine ? '#efe6c6' : '#fbf8ee'; x.fillRect(28, y - 24, 370, 46); x.fillStyle = '#1b1d20'; if (n) { fits(x, n, 346, mine ? 32 : 26, mine ? 'Georgia' : 'Arial'); x.fillText(n, 40, y + 9); } x.beginPath(); x.arc(452, y, 18, 0, 7); x.fillStyle = '#3a3226'; x.fill(); });
  if (krone) { x.fillStyle = '#f7f9fa'; x.beginPath(); x.roundRect?.(300, 26, 176, 54, 14); x.fill(); x.fillStyle = '#5a6a72'; x.font = '700 22px Arial'; x.fillText('KroneHome', 318, 60); x.fillStyle = '#3ac46a'; x.beginPath(); x.arc(460, 53, 6, 0, 7); x.fill(); }
  const y = 52 + names.length * 65 - 32; if (glue || tape) { x.fillStyle = 'rgba(120,96,40,.45)'; x.fillRect(60, y + 6, 270, 26); } if (tape) { x.fillStyle = '#efe9d2'; x.save(); x.translate(195, y + 18); x.rotate(-0.012); x.fillRect(-140, -14, 280, 28); x.fillStyle = '#23262a'; x.textAlign = 'center'; fits(x, tape, 262, 21, '"Comic Sans MS", Arial'); x.fillText(tape, 0, 7); x.restore(); }
  if (before) { x.fillStyle = '#26364f'; x.fillRect(40, y + 38, 356, 24); x.fillStyle = '#f4efe2'; x.textAlign = 'center'; fits(x, before.toUpperCase(), 338, 18, 'Arial', 10); x.fillText(before.toUpperCase(), 218, y + 56); }   // who had this bell before you
}
/** The board in the staircase with what people have written: the last ones, on paper of their own. */
export function notes(x, w, h, L) {
  x.fillStyle = '#a77f4e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { x.fillStyle = i % 2 ? 'rgba(70,44,18,.18)' : 'rgba(255,226,170,.16)'; x.fillRect((i * 137) % w, (i * 89) % h, 5, 4); } x.strokeStyle = '#5a4026'; x.lineWidth = 16; x.strokeRect(0, 0, w, h);
  L.slice(-4).forEach((t, i) => { const X = 46 + (i % 2) * (w / 2 - 20), Y = 40 + Math.floor(i / 2) * (h / 2 - 14), W = w / 2 - 74, H = h / 2 - 58; x.save(); x.translate(X + W / 2, Y + H / 2); x.rotate((i * 37 % 7 - 3) * 0.009); x.fillStyle = ['#fbf8ee', '#eef3e2', '#f6ead0', '#e9eef4'][i]; x.fillRect(-W / 2, -H / 2, W, H); x.fillStyle = '#b3261e'; x.beginPath(); x.arc(0, -H / 2 + 12, 8, 0, 7); x.fill(); x.textAlign = 'left'; x.fillStyle = '#23262a'; x.font = `500 ${W > 380 ? 23 : 19}px Georgia`; let l = '', y = -H / 2 + 46; for (const q of t.split(' ')) { if (x.measureText(`${l} ${q}`).width > W - 34 && l) { x.fillText(l, -W / 2 + 17, y); l = q; y += 27; if (y > H / 2 - 12) { l = '…'; break; } } else l = l ? `${l} ${q}` : q; } x.fillText(l, -W / 2 + 17, y); x.restore(); });
}
/** The box with the little window. */
export function moneybox(k, g, x, y, z, open = false) { const b = k.c('#2c3e50', 0.5), p = k.c('#efe8d6', 0.9); k.box(b, 0.24, 0.15, 0.17, x, y + 0.075, z, g); if (!open) { k.box(b, 0.25, 0.02, 0.18, x, y + 0.16, z, g); k.box(k.c('#d99a4a', 0.8), 0.1, 0.004, 0.07, x, y + 0.172, z, g); k.box(p, 0.035, 0.18, 0.182, x + 0.09, y + 0.085, z, g); } else k.box(b, 0.25, 0.18, 0.02, x, y + 0.23, z - 0.1, g); }

