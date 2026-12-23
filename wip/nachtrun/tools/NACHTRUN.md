# Berlin Life: alle wijken met de hand (logboek van 23 december 2026)

Dit hoort bij `STATUS-fase-1.md`. Hier staat per ronde de versie om naar terug te draaien, en per wijk wat er te doen is en wat niet op beeld is gezien. Werkplaats van deze chat: `/home/claude/work` (BRIEF.md, merge.sh, look.sh, doors.sh, werkmappen in `wt/`).

## Terugdraaien (alias `berlin-metro-one.vercel.app` hierheen)
| Ronde | Wijken | Commit | Deployment |
|---|---|---|---|
| vóór de nachtrun | – | 6736837 | dpl_B6wtryPUPRCcepzkTdt96im6583G |
| 1 ✅ 04:25 | marzahn, lichtenberg, treptow | 22dce5c | dpl_BFbnMb5VpJUqZB2DrhJ3XXmHNnYo |
| 2 ✅ 05:22 | spandau, tegel, wedding + wijken laden op afstand | ffdf481 | dpl_6HNw4Zh5emabrVnFAH85NXavsB3P |
| 3 ✅ 06:20 | schoeneberg, dahlem, pankow | 83a7c24 | dpl_HJtYBBPVGHKspExDXbMhFWHWPcqH |
| 4 ✅ 07:10 | mueggelsee, wannsee, britz + twee reparaties | a807f7c | dpl_FiGSVM4koWd1DMWP1yF9n8zZEZ1Y |
| 5 ✅ 08:12 | adlershof, maerkisches, hohenschoenhausen | a77f98e | dpl_6UTB9GzPpqynGD6h7DHHK9yuUsBG |
| 6 ✅ 09:35 | zehlendorf, mariendorf, koenigsheide + verdwenen huizen terug | 955f72c | dpl_5xKdhHbwnQosi99qg8eziJxEzQVe |
| 7 ✅ 10:44 | gatow, hakenfelde, luebars | ac2f88b | dpl_KepjDB3wQ5kLFyEPfk8cRfJqStKP |
| tussendoor ✅ 10:56 | valse torens weg, springen en itemwiel (andere chat), 207 gebiedsplaatjes | a5bb93b | dpl_3xR18fuDMG3Nqp1Ni6LmkFiwDS5v |
| 8 ✅ 11:52 | lichterfelde, oberschoeneweide, gruenau, buch, mahlsdorf, staaken, wilmersdorf, rahnsdorf + autofysica en laatste treinen (andere chat) | 6e9d742 | dpl_6aoppG1vKy5GvRmK1t5sZrjkrQtD |
| 9 ✅ 12:50 | westend, gesundbrunnen, bohnsdorf, blankenfelde + nog 4.400 valse torens weg, dag van de week en hele namen (andere chat) | d42b432 | dpl_8psx8ZZH3yzMi5s5PeTLn9QzHBnQ |
| 10 ✅ 13:12 | nikolaiviertel, friedenau + teksten in kamers weer zichtbaar | dc6da3c | dpl_7uQWMt71eXQthpni9Utr1Bf4PKTr |
| 11 ✅ 16:42 | scheunenviertel + nieuw scherm en wijklogo's (andere chat) | a9c553d | dpl_XEHbZAztRCot6Lb3KqC6aCoxNSTt |
@@ROWS

## Hier verder (stand 23 december 16:45)
Alle 26 wijken uit het plan staan live, plus de extra wijken in de tabel. Door de gebruikslimiet zijn om 13:30 **negen kwartieren** halverwege gestopt. Hun code en al het gereedschap staan in de repo onder `wip/nachtrun/` (lees daar `README.md`), nog niet in het spel.
- **Bijna klaar, straatscènes en knoppen zonder fouten, nog niet nagekeken op beeld:** falkenhagen, kulturforum, bergmannkiez, boxhagen, graefekiez, rixdorf, helmholtz.
- **Half:** savignyplatz (geen jazzkelder, kamers, scènes of mensen), zoo (geen verzorgersochtend, voedertijden, scènes of mensen).
- **Daarna nog:** gebiedsplaatjes voor alle wijken vanaf ronde 8, STATUS-fase-1.md bijwerken vanaf ronde 7, testen op iPhone en iPad (snelheid, geluid).

## Wat er naast de wijken is veranderd
- **Wijken laden op afstand:** `src/districts/manifest.js` (gemaakt door `tools/district/manifest.mjs`) staat vooraf klaar, de rest van een wijk komt pas binnen 900 m van de rand of als een gebouw in zicht komt. **Na elke wijziging aan `skip`, `marks`, `kiez`, `sight`, `items` of vaste gezichten: manifest opnieuw maken en meecommitten.**
- **Drie controles zonder te spelen (`tools/district/`):** `scenes.mjs` speelt alle straatscènes met elk antwoord, `doors.mjs` drukt op elke gele knop, rijdt elke rit uit en gebruikt alles in elke kamer, `lost.mjs` zoekt buurhuizen die per ongeluk weg zijn. "Niet gezien" hieronder betekent: zonder fouten doorlopen, niet op beeld bekeken.
- **Valse torens weg (heel Berlijn):** 20.706 schuurtjes, zomerhuisjes en huishoeken stonden als toren van 12 tot 27 m, omdat de officiële meting de hoogte van de boom erboven had genomen. `tools/city/build_low.mjs` en `build_low.py` → sleutel `l` in `public/assets/city/p/`. **Opnieuw draaien na `build_places.py`.**
- **Verdwenen huizen terug:** bij 17 handgemaakte gebouwen waren buurhuizen meegegaan, ook bij oude wijken: de voet van het Europa-Center, huizen aan de Nollendorfplatz, de gebouwen naast de Borsigturm. Lijst in `src/districts/index.js`.
- **Graven** krijgen geen winkelbord meer (`src/data/notShops.js`), **hekken** staan niet meer dwars voor een poort, en bij schapen, geiten en gedenkplekken zit niemand meer te picknicken (`CityUsers.js`).

- **Teksten in kamers waren onzichtbaar.** Sinds de plaatsnamen (`PlaceTitle.js`) was alles wat een kamer via `title().show` vertelde weggehaald, ook in oude wijken. Hersteld om 13:12.
- **Oude joodse begraafplaats Große Hamburger Straße:** geen moderne graven meer, maar gras zoals in het echt.

## Per wijk vanaf ronde 7 (ronde 1 t/m 6 staan in STATUS)
- **gatow:** veer F10 Kladow–Wannsee, elk uur :20 tot :30 (−17825,7175), biertuin (−17893,7126), Gutshaus Neukladow wo–zo (−17069,6509), vliegveldmuseum met toren en hangar 3 (−18451,4767), molen za/zo apr–okt (−15573,3466), kraampje (−15429,3303), paarden (−16206,2687). *Fout:* de stad hangt een bord "Villa Luise" aan het Gutshaus. *Niet gezien:* aankomst bij Wannsee, molen draait.
- **hakenfelde:** autoveer met helpen aan de klep (−12366,−6260 en −12217,−6287), kajak langs de eilanden (−12102,−5700), bootje naar Valentinswerder (−12109,−5709), wilde zwijnen (−14789,−5886), kerk met klok (−13022,−10141) en smederij wo/za (−13074,−10090) in Heiligensee, grenstoren Nieder Neuendorf alleen lezen. *Niet gezien:* smeden, hele kajakronde.
- **luebars:** rit op het paard Kartoffel (−3262,−11424), stalwerk (−3249,−11416), kerk (−3215,−11342), markt op zondag (−3124,−11369), waterbuffels mei–okt (−4731,−11616), Buddhistisches Haus (−6901,−13095), Casinotoren Frohnau. *Niet gezien:* kraanvogels van dichtbij.
- **lichterfelde:** Fliegeberg beklimmen en zweven (−5682,11594), gaslampenronde bij schemer (−7749,9257), werkplaats di–zo 11–19 (−7474,9115), kano slepen apr–okt (−6750,9691), herten (−4038,9649), tram van 1881 (−5843,10059), honing op zaterdag (−6541,8999). *Fout:* een blok bij −6764,9709 staat voor de locomotief. *Niet gezien:* bord cadettenschool, graf, honingverkoper.
- **oberschoeneweide:** televisietestbank en kabelmachine in de Industriesalon (7298,6735), Behrens-toren (8092,7136), echohal (7638,6776), café (8024,7424), Kaisersteg (7405,7005). Openingstijden en prijzen verzonnen. *Niet gezien:* voorkant Reinbeckhallen.
- **gruenau:** roeien alleen (11990,12190) of met acht (11975,12183), finishtoren (11881,12144), botenhuis (11985,12222), museum wo (11915,12201), theedansant zo (11613,11873), ponten (11605,11563 en 15826,15603), steiger (13263,12530). De Riviera staat er opgeknapt, in het echt nog niet. *Niet gezien:* een hele race.
- **buch:** boekenkar en rolstoelwandeling in Haus 201 (6718,−12498), vogels tellen (3835,−11318), wei-hek (4010,−11190), Gläsernes Labor (6625,−11816), boekenkast (3223,−8110), tuintafel (4167,−11046). *Fout:* er staan bomen in de Panke. Toren en gevels bij benadering.
- **mahlsdorf:** rondleiding Gründerzeitmuseum wo en zo 10–18, eindigt in de Mulackritze (13914,2156), zaterdag maaien en feest mei–sept vanaf 18.30 (12858,2462), luisteren naar het meer (12441,2206), boeken (13528,2993). *Niet gezien:* Rohrpfuhl, borden bij het meer.
- **staaken:** rondleiding Fort Hahneberg apr–okt za/zo/feestdag 13.45–17.30 (−18221,−742), zweefvliegtuig en uitzicht (−17520,−272), Sternwarte op heldere avonden (−17452,−203), keuken ma–vr 11–14 (−16452,−706), filmkast (−18973,−1757), Gartenstadt met kerk. Data op het bord voor Dieter Wohlfahrt nagezocht. *Fout:* zonder wind landt het zweefvliegtuig na 20 s. *Niet gezien:* de landing.
- **wilmersdorf:** Thaimarkt vr–zo apr–okt 10–20 (−6436,2847), vlooienmarkt za/zo (−6456,3015), moskee (−6636,3400), toneelavond Schaubühne 19 u, niet op ma (−7231,2119), bruiloften Rathaus Schmargendorf vr/za (−8267,4474), wijn op het Rüdesheimer Platz (−6455,5000), sprong in de Halensee (−8650,2603), jeu de boules (−6595,3856). Marktdata, wijnseizoen en bezoektijden zonder bron. *Fout:* bestrating ligt in de Halensee. *Niet gezien:* bakken, dragen, wijn.
- **rahnsdorf:** kano door Neu-Venedig met 14 bruggen, 11 buren en elke dag een boodschap (18920,10276 en 19910,10386), roeipont F24 zelf roeien (18868,10331), dorpskerk (18826,10267), netten (18856,10317), Müggelheim met kolonistenhuis (17079,12425), tram 87 (19178,7940), Strandbad (18000,8622), Püttberge (20505,9219). *Fout:* mensen op een brug lijken op het water te staan als je peddelt. *Niet gezien:* netten, kiosk.
- **westend:** Haus des Rundfunks met paternoster, hoorspelgeluiden en repetitie ma–za 10–21 (−8974,1095), papieren bootje apr–okt (−8118,1614), podium Jungfernheide (−8606,−2747), klokken bij het Corbusierhaus (−11157,730), Halle 19, drie watertorens, Maria Regina Martyrum. *Fout:* voor het Kolbe-museum staan ook stadsbeelden. *Niet gezien:* publiek bij het podium, winter.
- **gesundbrunnen:** open ateliers Uferhallen vr–zo 12–20 (−2208,−3708), dansrepetitie di–zo 14–21 (−2090,−3756), bibliotheek Luisenbad ma–za (−1884,−3853), Kinderbauernhof (−1192,−5571), thee en tavla (−1520,−4473), Swinemünder Brücke (−1009,−3346), kersenbloesem in april (−565,−4062). Tijden van ateliers en repetitie verzonnen. *Niet gezien:* donkere finale van de dans.
- **bohnsdorf:** feest in de Akazienhof van Gartenstadt Falkenberg (10596,12259), vliegtuigspotter (9772,14937), torenvalk (10714,12722), planetenwandeling (7840,12936), dorpsvijver (9699,13573), bord van de spionagetunnel. Kleuren per huis en kerkgevels zijn een gok. *Fout:* BER is maar een dunne streep. *Niet gezien:* straatscènes, tafel dragen.
- **blankenfelde:** Botanischer Volkspark: bed 6 met vijf gewassen (−604,−9416), kas 12.30–17 (−477,−9434), geologische wand (−753,−9456), herten (−514,−9749), rit op de Arkenberge ma–za (343,−13264), lunch en hofwinkel op het Stadtgut (−797,−11020). *Fout:* bij de herten staat een dubbel hek. *Niet gezien:* Weltacker, bloeiende Koningin van de Nacht.
- **nikolaiviertel** (in mitte): ronde met de nachtwacht 20–24 uur (−109,305), orgel in de Nikolaikirche (−97,286), meegraven op de Molkenmarkt ma–vr 8–16 (96,355), carillon spelen di/do/za 15–18 (285,271), sluis (126,496), oude aak leegpompen (246,644), Zum Nußbaum en Letzte Instanz. De ronde heeft een stille halte bij drie echte Stolpersteine. *Fout:* het water in de sluis blijft op één hoogte. *Niet gezien:* hele ronde, vondst bij het graven.
- **friedenau:** planetarium met de hemel van vanavond, lampenwandeling en telescoop met de echte maan di–zo 17–22 (−4172,6778 en −4019,6817), zomerbad (−4164,6938), minigolf (−3985,6721), sleeën in de sneeuw (−3877,6815), papierwinkel (−5178,5116), boeken op marktdagen (−5073,5168). *Niet gezien:* open koepel, zwemmen.
- **scheunenviertel** (in mitte): alle acht Hackesche Höfe doorlopen, lampenronde 's avonds (−415,−545), bioscoop (−412,−544), dansen bij Clärchens (−756,−836), markt do/za (−360,−430), dansen aan de Spree mei–sept (−868,−357). *Fout:* balkons steken door de gevels van de Sophienstraße, het sneeuwt in de doorgangen. *Niet gezien:* spiegelzaal aan het eind.
@@DISTRICTS
