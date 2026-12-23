// Berlin Life — gatow/data: numbers of the real places. HILL: heights of the ground every 16 m around them (terrain model DGM1 of the city, the same numbers as CityHeights.js), so that floors on a
// slope lie level · outlines and doors (OpenStreetMap, ODbL, and the survey of the city) · the way of the F10 from Alt-Kladow to the big Wannsee.
const HILL = [
  [-1125, 438, 18, 20, 47.36, 0.099, 'PMNLJE@934@IMPPPPPIIIGB?=<:?GLNPPOOOKFC><?B@@DKMNNONOOOC?99@CBCHLMMMNMOORB=65<CDFKMLLKNOOPSC=2.8CHJKMKKMNPPPOE=-(8FKKKLKLNPPPOLD;(\'=JLKKKLMPOPPPHC4&.DLKKKKLOPPPPPG=0(8HLKLJKNOPPPPQE700=JKKLKLNOPPPQPG326@IJLKLMOPPPPPQL/19BIKJMMNPPPPPPQM+/;EJIKNNPPPPPPPQH\'1?GJIMNPPPPPPPPQ<)8EHIKNPPPPPPPPPP52AIIJMOPPPPPPPPPP9=HJIKOPPPPPPPPPPPCDJJJMPPPPPPPPPPPPIGJJLOPPPPPPPPPPPP'],
  [-1132, 432, 8, 8, 49.78, 0.016, 'PXSPPPOMWSQPPNOMPRQONKLLGQROKEEI=MQOHB@E>KMKEA>CHIIFD>77LGGFB9*&'],
  [-971, 202, 10, 9, 39.58, 0.026, 'P99=<9AFB1d57<=;@GC5_47=><=EE:[67=@>;BF@Y97<AA=>DE[;7:@B@>ADf657<BB?>Cr,128>A@=@p&,.29?>=?'],
  [-977, 214, 11, 9, 51.74, 0.045, 'PGEB>7.-.26UJGEA7.(+14QLIGB;/&(/3PLIGD>2(%,1MKHGE?6)\'+0LHFEDA7.*-1LEBBB@91/13MB>>?>96631L@<<<;99:51'],
  [-1075, 401, 18, 17, 43.48, 0.079, 'PC9:BKRUUUSOKJKLF:K?4;GPUTSRQOMLMK@5@73?LV[VSQOOOMME95,7:GQZ_[TQPOOMH=4;&@GOT[b^UQPOOJ@58C5KNSV]c^UPPOLC76AJINPTZ`b[RQOLE:7>HMOORW^b]URPMF<7=FMLRPU~a]VSPOI>7<EJMLVRX^]WSQPKC89CJLLKXRX~YTROME=9AIKLKMTQWYWSPJF@>CILKJLNPQTVUPLDACFLMLJKMOPPOQPNGDEJMNNKJLNPNNMLKJIIKMONLJKNPPJLKKJJLMNNNMJKMPPPHKKKKLNONMMKKNOPPP'],
  [-1147, 285, 28, 20, 45.42, 0.021, 'PQRRQRQQQQQPPOPPPRTTXZ][ZZYYPQRSRRQQSQQPNNOPPRTTW[[~ZZZZPQTTSSSRRQPNNLNOQRTTW[~[[[~[QSVVTTRRRPOLLMMOQRSVWZ~~~~]^UTVVURRQQPOMLLOOPRSUVY[^~^__WSUUTQQRPQONMNNOPRRSUW~]^``aXRSTRQQQRQPPMNMOPQQRUXZ^_`bcYRRQQQRQRRRPNMMMNPRSUXZ]`bcc~QQPQQRRRRSRNLKKMPRTVWZ]abdc~PQQPRRRRTSRNLIIMPRTVVY^bdcbXQRRRQQRTTSQNKHJLPSTUUY^decaXRRSRQRTTSQOMJJKMQRTSUX_hgc`WSRSSSSSSRPNJJJMOQQSSTY`mlb^WSRSTTSSRPPLJGJNOQRTSTXeuoaYVRTSSTSQRQOMGEIOPQSTSU[kzn^XUTRSSSSSRQOJEDIOPQSUUV_ryk]XVSRSTTSSSPMICCIOPQTUVYdqui^XWRRTTSTSQOMHBBJNPRTXX]dlmha[VSSRRSSQQOMGBCKNPSW~[]bdffd_WUSPOPRQPOLFCGKNQU~_[]^aabdc'],
  [-1020, 163, 15, 15, 35.55, 0.01, 'PTZ[WSSX_hopi^UASY[WRRUZ`ejrna@TY~XTRTW~^`glg;UWZYWVVVZ[[]``4UWVVWYXY[~[~~~3VWWUVXXX[^]]]^8VXYVXZYVY]]~]_BUWYWY]~VW[~[[]EVWWXY]^YWYZYZ~FVXXXY[][YXXXX~HWXXYYY[~[YWUW[JWXXYZY[[~ZWTUYJYXXYZZZ~[YWUUWJ[YXXZZ[~ZWVVVWL~ZXWY~~[XUVWXW'],
];
let grid = null; /** One character a step from the neighbour (west, for the first of a row north) → heights. */
const load = () => (grid = HILL.map(([i0, j0, w, h, v0, st, s]) => { const H = new Float32Array(w * h); let row = v0, v = 0; for (let j = 0, o = 0; j < h; j++) for (let i = 0; i < w; i++, o++) { const c = s.charCodeAt(o); v = (i ? v : row) + ((c === 126 ? 57 : c - 35) - 45) * st; if (!i) row = v; H[o] = v; } return [i0, j0, w, h, H]; }));
export function ground(x, z) { const u = x / 16, v = z / 16, i = Math.floor(u), j = Math.floor(v); for (const [i0, j0, w, h, H] of grid || load()) { const a = i - i0, b = j - j0; if (a < 0 || b < 0 || a >= w - 1 || b >= h - 1) continue; const f = u - i, g = v - j, o = b * w + a; return (H[o] * (1 - f) + H[o + 1] * f) * (1 - g) + (H[o + w] * (1 - f) + H[o + w + 1] * f) * g; } return WATER; }
/** Water level of the Havel here. */
export const WATER = 29.4;
/** Alt-Kladow: the wooden pier runs from the promenade to its head, the ship lies along the head. */
export const PIER = [[-17862.8, 7149.4], [-17827.2, 7172.5]], HEAD = [-17824.7, 7175.7];
/** The ship lies with its bow to the north-east; it leaves round the end of the piers and past the little island Imchen, and comes back along the promenade. */
export const BERTH = [-17818.8, 7178.9, 2.565], FAR = [[-17560, 7520], [-17330, 7640], [-17000, 7760], [-16700, 7900], [-16450, 8080], [-16280, 8330], [-16205, 8600], [-16205, 8730]];
export const LEAVE = [[-17818.8, 7178.9], [-17812.5, 7169.5], [-17802, 7161], [-17786, 7156.5], [-17768, 7163], [-17755, 7183], [-17750, 7215], [-17750, 7270], [-17715, 7365], ...FAR], COME = [[-17818.8, 7178.9], [-17827, 7193], [-17828, 7222], [-17790, 7290], [-17700, 7395], ...FAR];
/** Landing stage at the other end (district Wannsee). */
export const WANNSEE = { x: -16042, z: 10469, yaw: 0.9 };
