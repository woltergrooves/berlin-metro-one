// Berlin Life — hotels all over Berlin → src/data/hotels.js: node tools/life/hotels.mjs      (roadmap 13h; needs the city tiles)
//   Every one stands where a real hotel, hostel or guest house stands (OpenStreetMap, ODbL; December 2026). The names are invented, and what is inside is our own.
//   For each a front door on the façade nearest to the real entrance, and a floor for the room: as high as the house allows.
import fs from 'node:fs'; import { around, S, repo } from '../street/tiles.mjs';
import { door, taken } from './facade.mjs';
const log = console.log, { ADDR } = await import(repo + '/src/data/homes.js'), { LIST: OFF } = await import(repo + '/src/data/offices.js');
for (const a of Object.values(ADDR)) taken.push(a.door); for (const o of OFF) taken.push([o[4], o[5]]);
// kind | name | street | x | z of the real entrance
const L = `hostel|Hostel Zwölfbett|Otto-Braun-Straße 65|663|-477
hostel|Hostel Blaue Blume|Novalisstraße 14|-1312|-999
hostel|Hostel Letzter Zug|Lehrter Straße 68|-3114|-909
hostel|Hostel Ostwind|Warschauer Straße 43|2623|1767
hostel|Hostel Kellerkatze|Adalbertstraße 97|602|2175
hostel|Hostel Treidler|Tempelhofer Ufer 8|-1533|2344
hostel|Hostel Sonnendeck|Sonnenallee 6|1109|3578
hostel|Hostel Drei Schlüssel|Antwerpener Straße 40|-3763|-3150
hostel|Hostel Kleiner Bär|Archenholdstraße 44|6338|1657
hostel|Hostel Weiße Nächte|Berliner Allee 41|3007|-3185
hostel|Hostel Herdentrieb|Eldenaer Straße 60|3407|-81
hostel|Hostel Zapfenstreich|Lübecker Straße 46|-4260|-998
hostel|Hostel Plattenspieler|Marzahner Straße 8|7030|-2812
hostel|Hostel Flussbett|Gartenstraße 46|11210|8961
hostel|Hostel Endstation|Alt-Rudow 10|5367|11092
hostel|Hostel Zum letzten Bus|Sakrower Kirchweg 79|-18940|7776
pension|Pension Klappbett|Eberswalder Straße 35|104|-2458
pension|Pension Zwei Treppen|Tucholskystraße 13a|-1110|-463
pension|Pension Wasserfall|Hagelberger Straße 53|-1631|3093
pension|Pension Marktfrau|Winterfeldtstraße 42|-3743|2387
pension|Pension Treu und Glauben|Bleibtreustraße 34|-6069|1925
pension|Pension Messeschluss|Kaiserdamm 27|-8669|828
pension|Pension Morgenmantel|Konstanzer Straße 30|-6898|3182
pension|Pension Freispruch|Turmstraße 25|-4320|-882
pension|Pension Durchreise|Storkower Straße 162|3314|-1036
pension|Pension Nicht Berlin|Breite Straße 36|-13604|-2408
pension|Pension Lokführer|Am Borsigturm 1|-8038|-7315
pension|Pension Ohne Fluglärm|Scharnweberstraße 17|-5358|-5146
pension|Pension Kurze Nacht|Wilhelmsruher Damm 166|-3980|-8669
pension|Pension Pankebett|Pestalozzistraße 5|-157|-5812
pension|Pension Pferdenarr|Treskowallee 89|7944|4078
pension|Pension Gutes Stück|Alt-Mahlsdorf 9|13100|1844
pension|Pension Fünfte Etage|Kurt-Weill-Gasse 7|13281|-1760
pension|Pension Seeblick ohne See|Bölschestraße 126|14477|8173
pension|Pension Paddelboot|Mönchsheimer Straße 57|19802|9418
pension|Pension Ganz Hinten|Seddinpromenade 2|16654|16337
pension|Pension Lichtjahr|Rudower Chaussee 15|8395|9951
pension|Pension Spätschicht|Schnellerstraße 36|7184|7376
pension|Pension Mühlenflügel|Alt-Britz 73|1828|8117
pension|Pension Rollbahn|Ringbahnstraße 6|-1042|5883
pension|Pension Außenseiter|Prühßstraße 44|-1774|8454
pension|Pension Zum Kreisel|Grunewaldstraße 8|-6365|6625
pension|Pension Zimt und Zucker|Drakestraße 60|-7511|8777
pension|Pension Fußnote|Takustraße 39|-7953|6766
pension|Pension Stille Post|Kaunstraße 10|-12193|9078
pension|Pension Badehose|Königstraße 10|-16942|10644
pension|Pension Steckdose|Ohmstraße 4|-9132|-2025
pension|Pension Zum Barnim|Alt-Buch 45|6534|-12901
pension|Pension Storchennest|Alt-Karow 2|5192|-9896
pension|Pension Jägerlatein|Waidmannsluster Damm 148|-6089|-9714
pension|Pension Eisbader|Waldowstraße 1|5891|-2824
pension|Pension Dorfaue|Hennigsdorfer Straße 11|-12788|-10672
pension|Pension Rieselfeld|Alt-Gatow 6|-15548|3037
grand|Grand Hotel Kronleuchter|Leipziger Straße 106|-1331|957
grand|Grand Hotel Weltzeit|Karl-Liebknecht-Straße 32a|428|-649
grand|Grand Hotel Nachtfalter|Potsdamer Platz 3|-2259|957
grand|Grand Hotel Flusspferd|Budapester Straße 45|-4747|1504
grand|Grand Hotel Neukölln am Meer|Hasenheide 14|778|3549
grand|Grand Hotel Kiefernduft|Brahmsstraße 10|-9202|4130
grand|Grand Hotel Hauptmann|Grünauer Straße 1|10792|8635`.split('\n').map(l => l.split('|'));
const out = [], WANT = { hostel: 3, pension: 2, grand: 6 }; let bad = 0; for (const [kind, name, street, x, z] of L) {
  S.tiles.clear(); await around(+x, +z, 140); const q = door(+x, +z, 90, kind === 'grand' ? 11 : 5.6); if (!q) { bad++; log('✗ no door', name); continue; } taken.push(q.at); const fl = Math.max(0, Math.min(WANT[kind], Math.floor((q.h - 2.6) / 3.2) - (q.h > 9 ? 1 : 0))), id = kind[0] + (out.filter(o => o[1] === kind).length + 1); out.push([id, kind, name, street, ...q.at, fl]); log(`${q.d.toFixed(0).padStart(3)} m  ${id.padEnd(4)}${name} · ${q.h.toFixed(0)} m high, floor ${fl}`); }
fs.writeFileSync(repo + '/src/data/hotels.js', `// Berlin Life — data/hotels: ${out.length} places to sleep. Each stands where a real hotel, hostel or guest house stands (OpenStreetMap, ODbL; December 2026), the names are invented. Made by tools/life/hotels.mjs, do not edit. City metres.\n//   [id, kind, name, street, door x, z, yaw, floor of the room]\nexport const LIST = [\n${out.map(q => '  ' + JSON.stringify(q)).join(',\n')},\n];\n`);
log(bad ? `✗ ${bad}` : `✓ ${out.length} hotels`); process.exit(bad ? 1 : 0);
