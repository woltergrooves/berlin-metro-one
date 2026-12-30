// Berlin Life — ber/stands: where aircraft stand at the piers. Nose wheel and direction of every stand from OpenStreetMap; who stands there follows from hour and day, the same for everybody.
const W = [0.9397, -0.342], S = [-0.342, -0.9397], N = [0.342, 0.9397];
/** { p nose wheel, d direction of the nose, bridge: [start on the pier or null, drum] } */
const west = [[6410, 17803], [6379, 17715], [6349, 17634], [6335, 17591], [6320, 17551], [6303, 17509], [6259, 17386], [6242, 17345], [6228, 17304], [6213, 17263], [6199, 17221]].map(p => { const q = 61.5, a = [p[0] + W[0] * q + 0.342 * -12, p[1] + W[1] * q - 0.9397 * 12]; return { p, d: W, bridge: [a, [a[0] - W[0] * 33, a[1] - W[1] * 33]] }; });
const south = [[6568, 17795], [6614, 17777], [6655, 17761], [6696, 17746], [6738, 17732], [6780, 17718], [6819, 17703], [6862, 17688]].map(p => ({ p, d: S, bridge: [null, [p[0] - 0.342 * 21 - 0.9397 * 13, p[1] - 0.9397 * 21 + 0.342 * 13]] }));
const north = [[6225, 17071], [6263, 17058], [6302, 17044], [6343, 17029], [6384, 17014], [6424, 16995], [6466, 16984], [6506, 16966], [6547, 16951], [6589, 16939]].map(p => ({ p, d: N, bridge: null }));
export const STANDS = [...west, ...south, ...north];
/** The front door: on the left, a little behind the nose wheel. */
export const door = s => { const [a, b] = s.d; return [s.p[0] - a * 0.4 + b * 2.3, s.p[1] - b * 0.4 - a * 2.3]; };
