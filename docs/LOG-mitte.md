# Logboek Mitte (chat 1, vanaf 23 december 2026)

Hoort bij het plan "twee chats naast elkaar". Per gebied: wat echt is, wat verzonnen is, en de versie om naar terug te draaien.

## Bron om naar te kijken
Schuine luchtfotos van heel Berlijn uit 2025, vier richtingen: https://www.businesslocationcenter.de/berlin-economy-overview-map/?lang=en (knop met het plaatje linksboven, dan een adres zoeken). Alleen kijken voor feiten: kleur, dak, verdiepingen, terrassen. Niets overnemen in de game: het impressum vraagt toestemming voor gebruik van afbeeldingen. Het downloadportaal van het fotomodel was op 23 december nog in onderhoud, de voorwaarden zijn nog niet gelezen.

## Terugdraaien (alias berlin-metro-one.vercel.app hierheen)
| Gebied | Commit | Deployment |
|---|---|---|
| voor gebied 1 (met werk van chat 2) | a8041d3 | dpl_3DzPy1dqEGnzLt9mSazM624PTuq5 |
| 1 Kulturforum en Potsdamer Platz, live 23 dec | 02011e1 | dpl_97MpqKeYeZP2A8QCnhwJuHorAomj |
| voor gebied 2 (met werk van de andere chat) | d027d93 | dpl_CNgmTVmStZKjJJxi8HWkDs8pYFSc |
| 2 Unter den Linden, Friedrichstraße, Gendarmenmarkt, live 23 dec (met stations in de open lucht, fiets en auto van de andere chat) | f5489a0 | dpl_6HyXZJ8GwEHTunUvktBfZGnQRSzS |
| bomen verspringen niet meer, live 23 dec | ace9670 | dpl_rcQjdXQ9VtkZ1JGGeGvekvmjxecz |
| voor de tunnelfout (met werk van de andere chat) | 92ce245 | dpl_5QdKcahwJBaQbcawoPbWizyU5rvu |
| treinen houden hun plaats bij de tunnelmond (U2 Potsdamer Platz, alle lijnen), live 23 dec | 8515047 | dpl_23NFJWEgZpieRtQw7WTNuoeRPnXK |

## Gebied 2: Unter den Linden, Friedrichstraße, Gendarmenmarkt
Map: `src/districts/linden` (nieuw). 88 huizen plus de twee torenhuisjes naast de Brandenburger Tor. Gebouwd door een chat alleen, zonder agents, 23 december 2026.

### Hoe het werkt
- Omtrek, hoogte, daken en binnenplaatsen: officiële meting (LoD2), met een script ingepakt (`tools/district/houses`, zie README daar). Per huis een regel in `houses.js`: soort gevel, begane grond, kleur, dak, dakkapellen, balkons, pilasters.
- Ramen liggen echt terug in de muur zonder extra driehoeken (de shader kijkt in de nis), winkels hebben een inkijk, arcades zijn 2,6 m diep. Alle gevels en daken samen ca. 23.000 driehoeken in 15 groepen. Lijsten en pilasters alleen binnen 160 m.
- `lib.js` is bruikbaar voor gebied 3, 4 en 5.

### Echt, en waarvandaan
- Plaats, vorm, hoogte: meting. Kleur van muur en dak, aantal verdiepingen, dakkapellen, terugliggende verdiepingen: luchtfotos 2025 van de Wirtschaftsatlas, alleen bekeken. Winkelnamen: stadskaart (stonden er al).
- Pariser Platz: Haus Liebermann, Haus Sommer, bank met glazen koepel, Franse en Amerikaanse ambassade, DZ Bank, Akademie der Künste, Adlon, hoekhuis Wilhelmstraße.
- Unter den Linden: nrs. 74 tot 76, 50, Russische ambassade, Aeroflot-hoek, Zollernhof, Haus der Schweiz, blok noordoosthoek Friedrichstraße, Staatsbibliothek, Komische Oper, Westin Grand, Lindencorso, Altes Palais, Alte Bibliothek, Hotel de Rome.
- Friedrichstraße van Behrenstraße tot Mohrenstraße: beide kanten, met Quartier 205, 206 en 207. Gendarmenmarkt: Hilton, noordrand, Charlottenstraße, Markgrafenstraße oostkant.

### Verzonnen, geschat of niet nagezocht
- Precieze raamindeling, deuren, plek en lettertype van opschriften, pilasters, balkons per as, kleurwaarden. Straatgevels in de schaduw van de luchtfoto (vooral noordkanten): neutraal gehouden.
- Adlon: de meting geeft 12 m, dat klopt niet. Hoogte (21,8 en 28,6 m) en binnenplaatsen geschat van de luchtfoto. Quartier 206: vlakke omtrek, zigzag eigen tekening.
- Unter den Linden 70 en de bouwplaats ernaast staan niet in de meting: plek en maat van de luchtfoto geschat, stand van de bouw eind 2026 onbekend. Quartier 207, huis Friedrichstraße 166 e.o. en Komische Oper stonden in 2025 in de steigers: getekend zonder steigers.
- Portiek en opschrift van de Staatsbibliothek, hal van de Russische ambassade, torenhuisjes: vereenvoudigd.
- Jaartallen en architecten op de tien borden: algemene kennis, niet met een bron nagezocht. Alle mensen en gesprekken zijn verzonnen.

### Te doen
- Tien borden om te lezen (Adlon, Russische ambassade, Zollernhof, Haus der Schweiz, Staatsbibliothek, Alte Bibliothek, Komische Oper, Hotel de Rome, Quartier 205 en 207), vijf straatscenes, twaalf zinnen van voorbijgangers. Nog geen kamers.

### Bekende fouten
- Niet op een iPad gemeten. Nog standaardhuizen: Friedrichstraße ten noorden van Mittelstraße en ten zuiden van Mohrenstraße, Dorotheenstraße, Wilhelmstraße, westelijk deel van de blokken aan de Glinkastraße, achterste rij Markgrafenstraße.
- Alle winkels hebben dezelfde soort inrichting. Smalle stukjes gevel zijn blind.

## Gebied 1: Kulturforum en Potsdamer Platz
Mappen: `src/districts/kulturforum` (westkant, kamers, mensen) en `src/districts/potsdamerplatz` (huizen ten oosten van de Potsdamer Straße).

### Te doen in de game
- Philharmonie (-2702,972): foyer, concert do t/m za om 20 uur van september t/m juni, lunchconcert woensdag 13 uur. Leeszaal Staatsbibliothek (-2651,1292), orgel en toren van St. Matthäus, zwanen (-2550,1499), skateboard op de Piazzetta (-2832,1203) bij droog weer 13-20 uur, lift van de Kollhoff-Tower, verkeerstoren, wippen in het Tilla-Durieux-Park. Alleen kijken en lezen: Tiergartenstraße 4, binnenhof van het Bendlerblock (-3072,1236).

### Verzonnen of niet nagezocht
- Plattegrond en inrichting van alle kamers, concertdagen en programma, kaartje van 16 euro, uren en ingang van de bibliotheek, uren van de verkeerstoren. Uren en 9 euro van het Panoramapunkt: uit het hoofd.
- Vensterindeling, deuren en belettering van de meeste huizen, het precieze verloop van de Muurlijn. Architecten en bouwjaren: algemene kennis, geen bron kunnen openen.

### Bekende fouten
- De Piazzetta loopt maar 1 m op (hoogtekaart van de stad). Smalle gouden kieren in het dak van de Philharmonie. Klein detail verdwijnt voorbij 200 m. Kanaalkant ten zuiden van de Staatsbibliothek, Schöneberger Ufer, Köthener Straße en ministerie Stresemannstraße: nog standaardhuizen.
- `kulturforum` is 311 KB code (doel 200). Driehoeken in beeld: 1 tot 3 % meer dan ervoor, tekenopdrachten 60 tot 170 meer. De grote concertzaal is zwaar (ca. 250.000 driehoeken). Niet op een iPad gemeten.
- Niet op beeld gezien: uitzicht van het platform naar oost en zuid, foyer in de pauze, Schellingstraße vanaf de stoep, sneeuw.

### Voor de volgende chat
- Werkplaats volgens `wip/nachtrun/README.md`, werkwijze per gebied in `docs/MITTE-BRIEF.md`. In een verse kopie eerst: `git config remote.origin.fetch '+refs/heads/*:refs/remotes/origin/*'`, anders ziet `ship.sh` niet wat de andere chat pusht.
- Eerst per straat de luchtfotos bekijken, dan pas bouwen. Dat scheelde hier een hele verbeterronde.
- Volgende gebied: 3 Museumsinsel, Regierungsviertel.

### Huizenlijst oost
#### Houses along the streets of kf-a (Potsdamer Platz and south of it)
Outline and height of every house: official survey (LoD2), unless noted. "Map" = OpenStreetMap or survey data in the repo. "General knowledge" = known without a source at hand: the search tool gave links only, no text, so these facts were NOT looked up. "Aerial" = seen on the aerial view 2025 (Wirtschaftsatlas, given by the player), only looked at, nothing copied. No Street View, no Google 3D.

| Street | House | Position x,z | State | Known, and from where | Invented or estimated |
|---|---|---|---|---|---|
| Potsdamer Platz | Kollhoff-Tower | -2286,1108 | by hand before, corrected now | height (survey), aubergine-red brick, gardens with green edges on the setbacks, crown of piers (aerial) | details of ledges, exact beds |
| Potsdamer Platz | Potsdamer Platz 11 (Piano tower) | -2257,1145 | by hand before, front redone now | orange-ochre terracotta, shafts beside a glass prow, planted low wing (aerial), shafts 74 m (survey) | exact line between glass and terracotta, window axes |
| Potsdamer Platz | BahnTower | -2280,1033 | by hand before | green-blue glass, round side south and west, flat screen on the north side that rises higher (aerial) | exact height of the screen (104.8 m) |
| Potsdamer Platz | station halls north and south | -2218,1014 / -2204,1138 | by hand before | position, size (survey), grey glass roof in a grid (aerial) | inside |
| Potsdamer Platz | traffic tower | -2198,1082 | by hand before, clocks now | five sides, lamps side by side | clock face |
| Potsdamer Str. | red middle strip between two rows of trees | -2236,1059 to -2474,1086 | by hand now | red paving, double trees (aerial), trees were in the city data | exact edges |
| Potsdamer Platz | Ritz-Carlton, Beisheim Center | -2262,950 / -2197,949 | by hand before | cream stone, planted terraces (aerial), heights (survey) | cornices |
| Potsdamer Platz | course of the Wall, double row of setts | -2180,930 to -2098,1236 | by hand now | that it exists (general knowledge) | exact course, places of the plates |
| Alte Potsdamer Str. | Weinhaus Huth | -2295,1179 | by hand before, roof redone now | 1912 (general knowledge), pale stone, one steep red roof, flat planted roof, corner turret with light dome (aerial) | heights of roof and turret |
| Alte Potsdamer Str. | house with round corner, by The Playce | -2353,1213 | by hand now | outline (survey), orange-red terracotta, drum on the corner (aerial) | windows, yard inside is missing |
| Alte Potsdamer Str. | wedge-shaped house | -2379,1177 | by hand now | outline (survey), red terracotta, dishes on the roof (aerial) | windows |
| Alte Potsdamer / Eichhornstr. | The Playce, long glass roof | -2348,1281 | by hand now | position, height 16 m (survey), former Arkaden (general knowledge), long glass roof (aerial) | shape of the ridge, both glass ends, lettering |
| Potsdamer Str. | house of the CinemaxX | -2372,1127 | by hand now | name (map), outline (survey), orange-brown fronts (aerial) | windows |
| Potsdamer Str. | house between Varian-Fry-Str. and Voxstr. | -2450,1123 | by hand now | pale blue and ochre parts (map), pale yellow stone, brown roof (aerial) | windows, that the blue is glass |
| Marlene-Dietrich-Platz | Theater am Potsdamer Platz | -2490,1325 | by hand now | folded roof planes (survey), greenish grey metal roof, dark walls, orange-red base, folded triangle over the steps (aerial) | number of folds, columns, lettering, glass front, height of the steps |
| Marlene-Dietrich-Platz | Spielbank | -2490,1212 | by hand now | folded roofs (survey), colours as the theatre (aerial) | shop band, lettering, panels |
| Marlene-Dietrich-Platz | Grand Hyatt | -2444,1186 | by hand now | pink-red sandstone, small windows in rows, yard (aerial) | exact windows, canopy, lettering |
| Marlene-Dietrich-Platz | east side, three wings | -2387,1271 | by hand now | outline (survey), orange terracotta (aerial) | windows |
| Marlene-Dietrich-Platz | house with the dome | -2403,1338 | by hand now | light blue dome in a white ring, round terracotta drum, curved side of dark glass (aerial), heights (survey) | windows, top of the dome 45.6 m |
| Eichhornstr. / Reichpietschufer | Atrium Tower | -2440,1433 | by hand now | Piano, 106 m, green cube (task and general knowledge), hall position (survey) | tower body 85.8 m, wings 35.2 and 42.5 m (survey gives one mean of 55 m), size and height of the shaft and the cube, which sides are glass. Ochre terracotta, brown roof, green glass hall roof, pale green cube on a slim shaft: aerial |
| Linkstr. | three houses by Rogers | -2293,1229 / -2316,1293 / -2341,1356 | by hand now | outlines, round towers (survey), Rogers (general knowledge), square glass roofs on two, the third open to the east, white-grey metal (aerial) | places of the blinds, steel ties, terraces are simplified |
| Linkstr. | corner of Eichhornstr. | -2355,1418 | by hand now | outline (survey), red terracotta (aerial) | windows |
| Linkstr. / Schellingstr. | Volksbank, two houses | -2389,1475 / -2408,1565 | by hand now | outlines (survey), Isozaki, brown and rose stripes, wavy top (task and general knowledge) | stripe width, wave, lettering, that the bank's name belongs on the north house |
| Gabriele-Tergit-Promenade | Park Kolonnaden, head house | -2134,1203 | by hand now | round outline, 41 m (survey), grey glass front, red brick behind, grey-blue vaults (aerial) | exact line between glass and brick |
| Gabriele-Tergit-Promenade | Park Kolonnaden, four houses | -2144,1240 / -2172,1312 / -2199,1384 / -2218,1433 | by hand now | outlines, 28 to 29 m (survey) | windows, columns all round. Bright red brick and grey-blue vaults: aerial |
| Leipziger Platz | north-west corner | -2107,967 | by hand now | outline, setback (survey), pale grey stone grid, silver top, planted roofs (aerial) | exact windows |
| Leipziger Platz / Stresemannstr. | south-west corner | -2100,1124 | by hand now | outline, setback (survey), pale grey stone grid, silver top, planted roofs (aerial) | exact windows |
| Koethener Str. | Meistersaal | -2141,1416 | by hand now | name and place (map), 1913 (general knowledge) | pilasters, portal, windows |
| Koethener Str. | other houses, U-Bahn Mendelssohn-Bartholdy-Park and the houses over it | -2250,1510 / -2290,1590 / -2150,1460 | unknown, standard front | outline (survey) | left alone: the U2 runs through them |
| Stresemannstr. | ministry and neighbours | -2090,1290 / -2085,1200 | unknown, standard front | outline (survey) | |
| Reichpietschufer | row south of Schellingstr. to Linkstr. | see Volksbank, Atrium Tower | by hand now | | |

### Huizenlijst west
#### Houses west of Potsdamer Straße and Ben-Gurion-Straße (agent kf-b, 23 December 2026)
State: **before** = by hand in the night run, checked and corrected now · **now** = by hand now · **left** = still the city's standard house.
Source of every outline and height: official survey (LoD2). "Aerial" = seen on the official oblique aerial view of 2025, only looked at. "Memory" = general knowledge, not checked with a source. WebSearch gave titles and links only, so architects and years also rest on memory, except where noted.

| Street | Position (x, z) | House | State | Known (source) | Invented or neutral |
|---|---|---|---|---|---|
| Herbert-von-Karajan-Str. | -2647, 985 | Philharmonie | before | ochre-gold walls, silver-white tent with peak, grey foyer roofs, folded glass canopy (aerial) | size of the panels, lettering, pattern of portholes |
| same | -2692, 1055 | Kammermusiksaal | before | copper colour, white star roof, brown gravel round it (aerial) | lettering, portholes |
| Tiergartenstr. 4 | -2652, 919 | Memorial, blue glass wall | before | place, blue wall, grey field between low walls (aerial) | form of the desk |
| Ben-Gurion-Str. | -2568, 961 | Musikinstrumenten-Museum and institute | now | brown gravel roofs, row of sheds, round skylights (aerial) | windows, position of the door, lettering, flag |
| Matthäikirchplatz | -2799, 1015 | Kunstgewerbemuseum | now | red brick, light towers, gravel roofs, planted courtyard (aerial) | windows, form of the entrance, lettering |
| same | -2835, 1085 | Piazzetta | now | zigzag paving in grey, white, pale red, steps to the street (aerial) | exact course of the bands |
| same | -2809, 1087 | Pavilion on the Piazzetta | now | white roof (aerial) | fronts, use |
| same | -2902, 1098 | Entrance hall of the museums | now | pale walls, gravel roof (aerial) | windows, glass bays, canopy, lettering |
| same | -2852, 1158 | Kunstbibliothek, Kupferstichkabinett | now | outline only | walls (taken over from the hall), window bands, door, lettering |
| same | -2798, 1212 | St.-Matthäus-Kirche | before | light turquoise copper roofs (aerial), striped brick (memory) | details of windows |
| Scharounstr., Potsdamer Str. | -2731, 1199 | Building site of berlin modern | before, roof rebuilt | topping out 2025, opening put off to 2030 (search titles) | shell, rafters, tarpaulins, scaffolding: how far it is at the end of 2026 is not known |
| Potsdamer Str. | -2585, 1290 | Staatsbibliothek | before | gold body, light upper roof, white sheds, glass pyramids, green hexagon (aerial) | number of sheds, windows |
| Potsdamer Str. | -2680, 1370 | South-west part of the Staatsbibliothek (Ibero-Amerikanisches Institut) | left | survey | front |
| Sigismundstr. | -2969, 1144 | Gemäldegalerie | now | outline, height | colour, pilasters, foot, lanterns on the roof (memory or invented) |
| Sigismundstr. | -2934, 1184 | Villa Parey | now | old house built into the gallery, war damage left visible (memory) | windows, door, place of the holes |
| Hitzigallee | -2964, 1254 | four rows of flats | now | pale walls, grey roofs, brown spine (aerial) | balconies, windows, architect not known |
| Stauffenbergstr. | -2998, 1062 | group of old houses before the gallery | now | outline, height | whole front, which villa it is (no name in the game) |
| Stauffenbergstr. | -3039, 1270 | JW Marriott Hotel | now | pale stone, gravel roofs, roof gardens, tower (aerial), name (city data) | canopy, door, lettering, flags |
| Stauffenbergstr. | -3135, 1189 | Bendlerblock, east wings, memorial | now | cream walls, slate roofs, red roof at the south corner (aerial), use and history (memory) | gateway, rusticated foot, lettering, bronze plate |
| Stauffenbergstr. | -3079, 1123 | Embassy of Egypt | now | red-brown stone (memory) | windows, door |
| Reichpietschufer | -2955, 1349 | Wissenschaftszentrum | now | plan, rose and light blue bands, higher six-sided tower, solar panels, stone front with gable (aerial) | exact window count, half columns, balcony, arcades |
| Reichpietschufer 60 | -3077, 1388 | Shell-Haus | now | waves, steps, pale travertine (aerial, survey) | shop windows, door, height of one wave (survey has a gap there) |
| Reichpietschufer | -3245, 1301 | Bendlerblock, main building | now | outline, height | colour, mansard roof, six columns, fence (memory or invented) |
| Reichpietschufer | -3202, 1354 | house beside it | now | outline, height | whole front |
| Hildebrandstr. | -3365, 1243 | Memorial of the Bundeswehr | now | place, size, year, architect (memory) | pattern of the bronze |
| Hildebrandstr. | -3360, 1144 | Embassy of Estonia | now | place (city data) | front, door |
| Hildebrandstr. | -3285, 1091 | Embassy of Slovakia | now | place (city data) | whole front, flag of the EU because the own flag has arms |
| Tiergartenstr. | -3050, 1036 | Embassy of Austria | now | architect (search titles), three parts, copper curve (memory) | colours of the two other parts, windows |
| Tiergartenstr. | -3114, 1056 | Baden-Württemberg | now | architect and pale stone (memory) | pillars, windows, lettering |
| Tiergartenstr. | -3164, 1049 | Embassy of India | now | architect (search titles), red sandstone (memory), cylinder and round court (survey) | slits, lettering |
| Tiergartenstr. | -3199, 1041 | Embassy of South Africa | now | outline, height | warm stone, glass hall, windows |
| Tiergartenstr. | -3261, 1045 | Embassy of Turkey | now | outline, height | stone, lattice, door |
| Tiergartenstr. | -3338, 1044 | Embassy of Italy | before, rebuilt | rose plaster, travertine, columns (memory) | number of columns, doors |
| Tiergartenstr. | -3444, 1056 | Embassy of Japan | before, rebuilt | outline, height | portal, stone colour |
| Hiroshimastr. | -3368, 1126 | Embassy of Greece | now | place (city data) | whole front |
| Hiroshimastr. | -3390, 1181 | Friedrich-Ebert-Stiftung | now | place (city data), round hall (survey) | whole front |
| Hiroshimastr. | -3460, 1149 | United Arab Emirates | now | place from memory, not in the city data | arches, gate, domes |
| Hiroshimastr. | -3426, 1285 | office block (Bundesamt für Bauwesen in the city data) | now | outline, height | whole front |
| Reichpietschufer 20 | -2545, 1467 | GIZ house beside the canal | left | survey, name (city data) | |
| Schöneberger Ufer | -3050 … -2790, 1450 … 1500 | row on the south bank | left | survey | |
| Potsdamer Brücke | -2770, 1430 | bridge | left | the city's own bridge with rails | |
