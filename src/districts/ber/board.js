// Berlin Life — ber/board: the departures of this day. Follows from hour and day, so the big board, the terrace and a friend beside you all say the same. Airlines and flights are invented, the towns are real.
import { flight, AIRLINES, TYPES } from '../bohnsdorf/fly.js';
import { rnd } from '../bohnsdorf/lib.js';
const STEP = 12, two = v => String(v).padStart(2, '0'), GATES = ['A01', 'A03', 'A05', 'A08', 'A11', 'A14', 'A16', 'A19', 'B08', 'B12', 'B16', 'C04', 'C08'];
export const time = m => `${two(Math.floor(m / 60) % 24)}:${two(Math.floor(m % 60))}`;
/** The next n flights after this minute: { m, town, no, line, type, gate, late, state } */
export function departures(day, minute, n = 9) {
  const L = []; for (let i = Math.ceil((minute - 4) / STEP); L.length < n && i < (minute + 1440) / STEP; i++) {
    const m = i * STEP, h = m / 60 % 24, d = day + Math.floor(m / 1440), s = d * 211 + i % (1440 / STEP); if (h < 5.4 || h >= 23) continue; const f = flight(s, h), late = rnd(s, 21) < 0.16 ? 10 + Math.floor(rnd(s, 23) * 9) * 5 : 0, left = m - minute;
    L.push({ m, town: f.town, no: `${AIRLINES[f.l][0].slice(0, 2).toUpperCase()} ${f.no}`, line: AIRLINES[f.l][0], colour: AIRLINES[f.l][1], type: TYPES[f.t][0], gate: GATES[Math.floor(rnd(s, 25) * GATES.length)], late, state: late ? `Verspätet ${time(m + late)}` : left < 6 ? 'Gate closed' : left < 24 ? 'Boarding' : left < 48 ? 'Go to gate' : '' });
  } return L;
}
/** Draws the big board on a canvas, 1536 × 640. */
export function drawBoard(x, day, minute) {
  x.fillStyle = '#0e1a2c'; x.fillRect(0, 0, 1536, 640); x.fillStyle = '#f2c230'; x.fillRect(0, 0, 1536, 78); x.fillStyle = '#10182a'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = '700 48px "Helvetica Neue", Arial, sans-serif'; x.fillText('Abflug  Departures', 28, 42); x.textAlign = 'right'; x.fillText(time(minute), 1508, 42);
  departures(day, minute, 9).forEach((f, i) => { const y = 78 + 31 + i * 62; if (i % 2) { x.fillStyle = '#15243a'; x.fillRect(0, y - 31, 1536, 62); } x.textAlign = 'left'; x.fillStyle = '#ffffff'; x.font = '700 40px "Helvetica Neue", Arial, sans-serif'; x.fillText(time(f.m), 28, y); x.fillText(f.town, 190, y); x.font = '500 36px "Helvetica Neue", Arial, sans-serif'; x.fillStyle = '#c4d2e4'; x.fillText(f.no, 580, y); x.fillText(f.line, 790, y); x.fillText(f.gate, 1010, y); x.fillStyle = f.late ? '#ff8a5a' : f.state === 'Boarding' ? '#7ee08a' : '#f2c230'; x.fillText(f.state, 1140, y); });
}
