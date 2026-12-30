// Berlin Life — life/script: a talk written as a list, so that a story is only words (roadmap 24 and 45).
//   'text'                                   one balloon, “Go on”
//   ['text', 'answer|what comes then|effects', …]   you choose; what comes then is put in front of the next balloon when it fits (420)
//   { if: 'flag', t: […] }  { no: 'flag', t: […] }   only when it is so
//   '@1 text' = the second person of the cast says it, '@- text' = nobody says it
//   An answer may go straight to its effects: 'Keep it|m5'.
//   effects  p:1200:What_for money you get, p:-300:What_for money you pay · b2 bond · r2 name in the district · m5 mood · t20 minutes · f:flag or f:flag:value · q:1 (handed back) · end = the talk is over
// o: { has(flag), flag(key, value), id (whose bond), name, who(i) → what c.ask wants for person i, bond(id, n), feel(k, n) }      → { end, q }
const MAX = 420, KEY = /^@(\d|-) /, ONLY = /^(?:(?:[brmt]-?\d+|q:[01]|end|f:\S+|p:-?\d+:\S+)(?: |$))+$/;
export async function tell(c, L, o, S = { carry: '', at: 0, end: false, q: null }) {
  const say = (t, a, at) => c.ask(t, a, at === '-' ? null : o.who ? o.who(at) : at);
  for (const n of L) {
    if (S.end) return S;
    if (n && typeof n === 'object' && !Array.isArray(n)) { if ((!n.if || o.has(n.if)) && (!n.no || !o.has(n.no))) await tell(c, n.t, { ...o, in: 1 }, S); continue; }
    let [t, ...A] = Array.isArray(n) ? n : [n]; const k = t.match(KEY), at = k ? (k[1] === '-' ? '-' : +k[1]) : 0; if (k) t = t.slice(3); t = o.fill ? o.fill(t) : t;
    if (S.carry) { if (S.at === at && S.carry.length + t.length + 1 <= MAX) t = `${S.carry} ${t}`; else await say(S.carry, ['Go on'], S.at); S.carry = ''; }
    const Q = A.map(a => { const e = a.split('|'); return e.length === 2 && ONLY.test(e[1]) ? [e[0], '', e[1]] : e; }), i = await say(t, Q.length ? Q.map(q => (o.fill ? o.fill(q[0]) : q[0])) : ['Go on'], at), q = Q[i]; if (!q) continue;
    S.carry = q[1] ? (o.fill ? o.fill(q[1]) : q[1]) : ''; const r = S.carry.match(KEY); S.at = r ? (r[1] === '-' ? '-' : +r[1]) : at; if (r) S.carry = S.carry.slice(3);
    for (const e of (q[2] || '').split(' ')) { if (!e) continue; if (e === 'end') S.end = true; else if (e.startsWith('q:')) S.q = +e.slice(2); else if (e.startsWith('f:')) { const [, f, v] = e.split(':'); o.flag?.(f, v === undefined ? 1 : v); } else if (e.startsWith('p:')) { const [, n, w] = e.split(':'), t2 = w.replace(/_/g, ' '); if (+n > 0) c.earn(+n, t2); else c.pay(-n, t2); } else { const v = +e.slice(1); if (e[0] === 'b') o.bond?.(o.id, v); else if (e[0] === 'r') c.rep?.(v); else if (e[0] === 'm') o.feel?.('mood', v); else if (e[0] === 't') c.time?.(v); } }
  }
  if (S.carry && (S.end || !o.in)) { const t = S.carry; S.carry = ''; await say(t, ['…'], S.at); } return S;
}
