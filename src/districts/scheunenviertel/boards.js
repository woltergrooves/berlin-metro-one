// Berlin Life — scheunenviertel/boards: plates to read at the places of this quarter. Only facts, short. The four about the Jewish history of these streets are in plain grey, nothing else hangs there.
import { M, picture } from '../kit.js';
import { Skin, Sheet, PI } from './lib.js';
import { BOARD } from './schwarz.js';

const blue = { bg: '#23425f', color: '#f2f4f4' }, grey = { bg: '#e9e7e1', color: '#24282a' };
/** [id, x, z, yaw (where its face looks), title on the plate, name, text, colours, solemn] */
export const BOARDS = [
  ['hoefe', -391.6, -533.6, 1.0, 'Hackesche\nHöfe', 'Hackesche Höfe', 'Built in 1906 and 1907 by Kurt Berndt: flats, workshops, offices and ballrooms round eight yards. August Endell drew the front of the first one, in glazed brick. It was repaired in the nineties.', blue],
  ['bahnhof', -447.4, -374.6, 2.8, 'S-Bahnhof\n1882', 'S-Bahnhof Hackescher Markt', 'Opened in 1882 as Börse, after the stock exchange near by. From 1951 it was called Marx-Engels-Platz, since 1992 Hackescher Markt. The architect was Johannes Vollmer.', blue],
  ['markt', -399.5, -447, 1.4, 'Hackescher\nMarkt', 'Hackescher Markt', 'Named after Count von Hacke, commander of the city. Around 1750 he had the marshy ground outside the Spandau Gate drained and built over, by order of the king. Market days are Thursday and Saturday.', blue],
  ['kirche', -572.2, -690.6, -1.4, 'Sophienkirche\n1712', 'Sophienkirche', 'Founded by Queen Sophie Luise and opened in 1713. The tower by Johann Friedrich Grael was finished in 1735. On the 13th of September 1964 Martin Luther King preached here, after the Marienkirche had become too full.', blue],
  ['handwerk', -472, -701.4, -0.5, 'Handwerker-\nvereinshaus', 'Sophienstraße 18', 'The house of the Berlin craftsmen’s association, finished in 1905. Its members came here to hear lectures, to sing and to argue. Since 1996 the halls in the yard have been a theatre, the Sophiensæle.', blue],
  ['ballhaus', -754.4, -862.6, 2.9, 'Ballhaus\nseit 1913', 'Clärchens Ballhaus', 'Fritz and Clara Bühler opened their dance hall here in 1913. After his death she went on running it, and people went to Clärchen’s. The house on the street was destroyed in the war. The garden is where it stood.', blue],
  ['weidt', BOARD[0] + 0.05, BOARD[1] + 1.1, 0, null, 'Otto Weidt’s workshop', 'Otto Weidt made brooms and brushes in this yard during the war. Most of the people who worked for him were blind or deaf, and Jewish. He hid them, bribed officials and sent food after those who had been deported. Many of them were murdered. The workshop is a museum today.', grey, 1],
  ['friedhof', -579.6, -551.6, -1.3, 'Alter Jüdischer\nFriedhof', 'Alter Jüdischer Friedhof', 'The first cemetery of the Jewish community of Berlin, used from 1672 to 1827. Moses Mendelssohn was buried here in 1786. In 1943 the Gestapo had it destroyed. One gravestone for Mendelssohn stands here again.', grey, 1],
  ['altenheim', -583.4, -572, -1.3, 'Große Hamburger\nStraße 26', 'Große Hamburger Straße 26', 'The old people’s home of the Jewish community stood here. The Gestapo turned it into a collection camp. The memorial plate speaks of 55,000 Jewish people of Berlin who were deported and murdered.', grey, 1],
  ['missing', -620.5, -634, -1.3, 'The Missing House\n1990', 'The Missing House', 'An air raid in February 1945 took the middle out of this house. In 1990 the artist Christian Boltanski had plates put on the two walls that are left: the names of people who lived here, and what they did for a living.', grey, 1],
];
export const TAFELN = { n: 'Tafeln im Scheunenviertel', x: -560, z: -620, yaw: 0, far: 700, near: 1, make(g) { const k = new Skin(-560, -620), S = new Sheet(); for (const [, x, z, y, head, , , c] of BOARDS) { if (!head) continue; const X = x + 560, Z = z + 620; k.at(X, 0, Z, y); for (const s of [-0.34, 0.34]) k.box('#4a4f52', 0.05, 1.75, 0.05, s, 0, -0.03); k.box('#4a4f52', 0.78, 0.62, 0.03, 0, 1.12, -0.012).at(); S.add(head, 0.74, 0.58, X + Math.sin(y) * 0.012, 1.43, Z + Math.cos(y) * 0.012, y, { ...c, px: 260 }); } g.add(k.mesh(M.metal()), S.mesh(picture, { day: 0.08, night: 0.35 })); } };
void PI;
