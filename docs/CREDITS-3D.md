# Credits — 3D people and textures (22 Dec 2026)

Shown in the game: start screen → **Credits** (`src/ui/HudSkin.js`).

## People (`public/assets/people/`, built with `tools/people/build_people.py`)
All parts come from the MakeHuman community asset packs (https://files.makehumancommunity.org), resized, decimated and recoloured.

| Part | Author | Licence |
|---|---|---|
| Base mesh, targets, skins, eyes, eyebrows, hair (`short01/02/04`, `bob01`, `afro01`, `ponytail01`, `braid01`), `male_casualsuit03/05`, `male_elegantsuit01`, `female_elegantsuit01`, `shoes01/03–06` | MakeHuman (Data Collection AB, Joel Palmius, Jonas Hauquier) | CC0 |
| Hand that holds the telephone (`phone_hand.glb`): base mesh, targets, finger bones, skin `young_caucasian_male`; grip and sleeve are our own (`tools/people/build_hand.py`) | MakeHuman (Data Collection AB, Joel Palmius, Jonas Hauquier) | CC0 |
| Hair `culturalibre_hair_01`, `culturalibre_hair_05` | culturalibre | CC0 |
| Hair `toigo_blunt_bob`, `toigo_fisherman_sweater`, `toigo_ankle_boots_female`, `toigo_ballet_flats` | MargaretToigo | CC0 |
| Hair `rehmanpolanski_hair_bun_brown` | RehmanPolanski | CC0 |
| `elvs_hooded_sweat_jacket1`, `elvs_male_shirt_untucked_bd1`, `elvs_male_shirt_tie_tucked1`, `elvs_male_trouser`, `elvs_jeans_straight_leg`, `elvs_disco_pants_skinny` | Elvaerwyn | CC BY |
| `mindfront_knitted_sweater_01/02`, `mindfront_lusekofta`, `mindfront_male_trousers_1` | Mindfront | CC BY |
| `punkduck_male_classic_jeans`, `punkduck_female_tight_jeans` | punkduck | CC BY |
| `janexx_old_female_sweater` | janexx | CC BY |

David Hasselhoff: outfit only (jacket with lights, piano scarf — `src/people/HoffOutfit.js`). The face is invented; no photo or likeness is used.

## Textures (`public/assets/tex/`, built with `tools/gfx/build_textures.py`)
Poly Haven (CC0): `asphalt_02`, `large_square_pattern_01`, `floor_pattern_02`, `leafy_grass`, `white_plaster_02`, `gravel_stones`, `concrete_wall_008`, `green_metal_rust`, `granite_tile_04`, `brick_wall_006`, `wood_planks`, `metal_plate_02`, `bark_brown_02`. Façades, leaves and clouds are drawn by the script.

## Objects and vehicles (`public/assets/props/`, built with `tools/props/`, 22 Dec 2026)
From the Objaverse collection (models published on Sketchfab by their makers). Changed for the game: scaled, reduced, parts and logos removed, recoloured (BVG yellow, city-cleaning orange, car colours).

| In the game | Model | Maker | Licence |
|---|---|---|---|
| `car_hatch` | [Modern Hatchback - Low Poly model](https://sketchfab.com/3d-models/055ff8a21b8d4d279debca089e2fafcd) | Daniel Zhabotinsky | CC BY 4.0 |
| `car_sedan` | [Generic sedan 2010 - Low poly model](https://sketchfab.com/3d-models/7fd6e15785fa4aa9bfd6e31eb7c97ba6) | Daniel Zhabotinsky | CC BY 4.0 |
| `car_wagon` | [Generic USA/EU Station wagon](https://sketchfab.com/3d-models/c14f271c9d414b8e8d25e7cec3bb44f5) | Anserkon | CC BY 4.0 |
| `car_van` | [D3S MB Vito Panel Van (W447) '15](https://sketchfab.com/3d-models/98d85b403ba0426f84636b575319e4f7) | DANZ | D3S DESIGN® | CC BY 4.0 (badges and type names painted over: `tools/props/debrand_van.py`) |
| `car_old` | [Generic sedan 1983 - Low poly model](https://sketchfab.com/3d-models/eea2763894544966b76463b0923266c0) | Daniel Zhabotinsky | CC BY 4.0 |
| `car_suv` | [Generic SUV - Low poly model](https://sketchfab.com/3d-models/2866efdfa943484391ef8313768e074d) | Daniel Zhabotinsky | CC BY 4.0 |
| `bus` | [Generic Town Bus](https://sketchfab.com/3d-models/14fe03d792914d51b6c6250b393c44fd) | own.guest | CC BY 4.0 |
| `bench_slat` | [Modern Bench 2](https://sketchfab.com/3d-models/118e358d76a642329b51c5cdd2ffc1c6) | Elasta Kristya | CC BY 4.0 |
| `bench_row` | [Japan Train Station Bench](https://sketchfab.com/3d-models/e23d79c1014a431bb913d15fc395b4f0) | ditovirnantio | CC BY 4.0 |
| `ticket` | [BWegt Fahrscheinautomat](https://sketchfab.com/3d-models/94a9a30168794b7c96130a0744b89922) | iStanley | CC BY 4.0 |
| `snack` | [[Stylized] Vending machine](https://sketchfab.com/3d-models/3c6de8d50fbd45909cf2efeb6d636113) | metrosp | CC BY 4.0 |
| `bin` | [Blue City Trash Can](https://sketchfab.com/3d-models/cb486920d18f4802b1f31bd949530240) | Raphael Escamilla | CC BY 4.0 |
| `hose` | [Fire Hose Cabinet](https://sketchfab.com/3d-models/befe18817b094900ad2290654f655cb8) | RED2000 | CC BY 4.0 |
| `signal` | [Subway Traffic Light // GameReady](https://sketchfab.com/3d-models/45468d0083e94b05971ed2c7c47027b6) | Xlay3D | CC BY 4.0 |
| `bottles` | [Empty beer bottles](https://sketchfab.com/3d-models/c5c009d8f7e6473c8eea32cbf5bab14e) | Ricardo Sanchez | CC BY 4.0 |
| `bottles2` | [Empty beer bottles](https://sketchfab.com/3d-models/c5c009d8f7e6473c8eea32cbf5bab14e) | Ricardo Sanchez | CC BY 4.0 |
| `extinguisher` | [Fire Extinguisher](https://sketchfab.com/3d-models/5676b179b3b744c0aaae53a3dcea2300) | Loïc | CC BY 4.0 |
| `bench_city` | [City Bench](https://sketchfab.com/3d-models/973507d6b4e44265887f8feffa6de13e) | matejbiskup97 | CC BY 4.0 |
| `shelter` | [Bus stop](https://sketchfab.com/3d-models/f0e7ff79b95d461bb69f5e927b5db062) | Mentalist | CC BY 4.0 |
| `bike` | [family bike](https://sketchfab.com/3d-models/692d4d1536f647acb6c7f652a99ecca7) | kreems | CC BY 4.0 |
| `bike_old` | [Bicycle](https://sketchfab.com/3d-models/197dd882a69846e0825e80566996cbba) | TheDrone | CC BY 4.0 |
| `scooter` | [e scooter](https://sketchfab.com/3d-models/93a1f690e9054236adf53cbf79facb1b) | Art_bor | CC BY 4.0 |
| `stand` | [Bike Rack](https://sketchfab.com/3d-models/c4aae071cc2543eeb98bcf1a76be40e4) | illustrationlogic | CC BY 4.0 |
| `wheelie` | [Garbage can - Stylized](https://sketchfab.com/3d-models/7cce16ad3deb472086c9997e01884115) | Uricaro97 | CC BY 4.0 |
| `dumpster` | [Street dumpster](https://sketchfab.com/3d-models/c0b27fe90dac48aeb44b43fd0fcaf583) | Loïc Norgeot | CC BY 4.0 |
| `post` | [german mailbox, loveletters only!](https://sketchfab.com/3d-models/5ed61d20ec7d4fc7b03c966d57e48300) | The Latest Shit | CC BY 4.0 |
| `cabinet` | [german electrical box](https://sketchfab.com/3d-models/02f10719f9aa4a8898a4431408f3162b) | The Latest Shit | CC BY 4.0 |
| `light_car` | [traffic light + animation](https://sketchfab.com/3d-models/30f361478c8143fbb463dcf9b2a0cb61) | Daniel Brück | CC BY 4.0 |
| `light_ped` | [Pedestrian Traffic Light](https://sketchfab.com/3d-models/2f720ea69cb2407ba8598c02305ce524) | ASA21 | CC BY 4.0 |
| `lamp_old` | [Street Lamp](https://sketchfab.com/3d-models/6881aa1e84b047d79860fa9297e05e22) | bez_glaza | CC BY 4.0 |
| `phone` | [Berlin-international-calls-public-phone-booth](https://sketchfab.com/3d-models/a81d24f5be1a41b28db06d54a606436b) | stromboli-studio | CC BY 4.0 |
| `parasol` | [White outdoor Umbrella](https://sketchfab.com/3d-models/d6c9705a4f8e421ea473196ab9910088) | Ngo.Phuoc.Truong | CC BY 4.0 |
| `crate` | [Beer crate](https://sketchfab.com/3d-models/1e1e77108edb45308123a0ec81faf4d3) | 3DDomino | CC BY 4.0 |
| `fridge` | [Low Poly Gas Station Fridge](https://sketchfab.com/3d-models/f146f66f8bc84829895e05de6895f0dc) | LB_Models | CC BY 4.0 |
| `doner` | [#SketchfabWeeklyChallenge Food Döner Kebap](https://sketchfab.com/3d-models/cb7d6cae048c4ba4b3d6bae84ab0f723) | Bob | CC BY 4.0 |
| `goods` | [Convenience Store Shelves](https://sketchfab.com/3d-models/15db5f6f195c4995898af1b0ce431f80) | ellieharrodine | CC BY 4.0 |
| `counter` | [HL2 inspired Display Cooler](https://sketchfab.com/3d-models/e15d0e48656f4bd8a0efe7fedffd24b4) | Kidney_02 | CC BY 4.0 |

Poly Haven (CC0): `cardboard_box_01`, `exterior_aircon_unit`, `fire_hydrant`, `outdoor_table_chair_set_01`, `planter_box_02`, `plastic_monobloc_chair_01`, `security_camera_02`, `street_lamp_01`, `trashbag`, `water_manhole_cover`. The train on the viaduct (`ubahn`) is the game's own HK model, reduced.
Track, pillars, stairs, clocks, help points, departure boards, cans and all adverts and packets are made in code; the brands on them are invented.

## Cars you can own (`public/assets/cars/`, built with `tools/props/build_own_cars.py` and `pack_own_cars.mjs`, 24 Dec 2026)
From the Objaverse collection (models published on Sketchfab by their makers). Changed for the game: scaled, reduced, cut into parts (body, boot, bumpers, doors, wheels), number plates and writing removed, paint made colourable; the roof of the cabrio is off. Names in the game are our own.

| In the game | Model | Maker | Licence |
|---|---|---|---|
| `banger` | [80s Generic midsize sedan - Low poly model](https://sketchfab.com/3d-models/e2678da920cc4be68dbc193727919ffb) | Daniel Zhabotinsky | CC BY 4.0 |
| `city` | [City Compact '95 - Low poly model](https://sketchfab.com/3d-models/122a22d210234596ad23623588d0d166) | Daniel Zhabotinsky | CC BY 4.0 |
| `taxi` | [Japanese sedan '86 - Low poly model](https://sketchfab.com/3d-models/5c17c582ef9549798f694b660feea42a) | Daniel Zhabotinsky | CC BY 4.0 |
| `estate` | ['80s Generic USA Station wagon - Low poly model](https://sketchfab.com/3d-models/aa0becb6e854422596cac6b21bf79787) | Daniel Zhabotinsky | CC BY 4.0 |
| `hatch` | [Modern Hatchback - Low Poly model](https://sketchfab.com/3d-models/055ff8a21b8d4d279debca089e2fafcd) | Daniel Zhabotinsky | CC BY 4.0 |
| `van` | [British van - Low poly model](https://sketchfab.com/3d-models/1c9a72bc6c77450194ad55c4b7ff7b5b) | Daniel Zhabotinsky | CC BY 4.0 |
| `volt` | [Italian compact car - Low poly model](https://sketchfab.com/3d-models/1fc5596cd7124e4ebb2e23b1d4439fc6) | Daniel Zhabotinsky | CC BY 4.0 |
| `family` | [Generic sedan 2010 - Low poly model](https://sketchfab.com/3d-models/7fd6e15785fa4aa9bfd6e31eb7c97ba6) | Daniel Zhabotinsky | CC BY 4.0 |
| `hot` | [Italian Group A '89 Hot Hatch - Low poly model](https://sketchfab.com/3d-models/97b15b067111443ebe05840137b49c65) | Daniel Zhabotinsky | CC BY 4.0 |
| `suv` | [Generic SUV - Low poly model](https://sketchfab.com/3d-models/2866efdfa943484391ef8313768e074d) | Daniel Zhabotinsky | CC BY 4.0 |
| `coupe` | ['07 Generic Coupe - Low poly model](https://sketchfab.com/3d-models/22abe5284d4c4b55920b8462eb24a8c1) | Daniel Zhabotinsky | CC BY 4.0 |
| `sport` | [Prototipo Speciale '95 - Low poly model](https://sketchfab.com/3d-models/3ab977050c334c13b6abb5de078b4957) | Daniel Zhabotinsky | CC BY 4.0 |
| `stroke` | [Trabant](https://sketchfab.com/3d-models/b2506c44e3004c998ce656cd07527124) | Declan McCulloch | CC BY 4.0 |
| `cabrio` | [Vanguard - Fictional Muscle Car](https://sketchfab.com/3d-models/194ab4697e7a46be8ffb5103f877cd59) | SimonStrikesBack | CC BY 4.0 |
| `saloon` | [Generic Electric sedan vector](https://sketchfab.com/3d-models/95f32d0d23bf4db48b1b28843385685f) | Antonis_zks | CC BY 4.0 |
| `super` | [Fictional supercar - V12 Goblin](https://sketchfab.com/3d-models/0a20e49ad5774d778567cb5c3f345786) | ollitei | CC BY 4.0 |

Where the filling stations stand (`src/data/fuel.js`): © OpenStreetMap contributors, ODbL.

## Sound (`public/assets/sound/steps.mp3`)
Footsteps: "Fantozzi's Footsteps" by Fantozzi and "Different steps" by TinyWorlds (both CC0, OpenGameArt), mixed and softened.

## Real buildings at Kottbusser Tor (`tools/walk/lod2walk.py`)
Geoportal Berlin, 3D-Gebäudemodelle LoD2 (as of March 2026) and TrueDOP 2026 (roof colours only) — Datenlizenz Deutschland Zero 2.0.

## Map data
© OpenStreetMap contributors (ODbL), including `kottbusser-tor-traffic.json` (`tools/walk/osm2routes.py`).

## Open city (`public/assets/city/`, built with `tools/city/`, 22 Dec 2026)

| What | Source | Licence |
|---|---|---|
| Amsterdam: buildings, roofs, year of building (Dec 2026) | 3D BAG v2025.09.03, TU Delft 3D geoinformation and 3DGI | CC BY 4.0 |
| Amsterdam: carriageways, pavements, water, green, fences, lamps, bins | BGT, Kadaster via PDOK | open data |
| Amsterdam: roof colour, grass and soil, view from the air | Beeldmateriaal Nederland via PDOK | CC BY 4.0 |
| Amsterdam: trees | Gemeente Amsterdam, api.data.amsterdam.nl | open data |
| Amsterdam: timetable of GVB and NS | OVapi, gtfs-nl of 30 Dec 2026 | open data |
| Buildings, roofs, heights | Geoportal Berlin, 3D building model LoD2 | dl-de/zero-2-0 |
| South of the city (BER, Schönefeld, 60 km²): buildings LoD2, terrain DGM1, aerial photo DOP20c | © GeoBasis-DE/LGB, daten.geobasis-bb.de (Daten geändert) | dl-de/by-2-0 |
| South of the city: carriageways, runways, aprons, taxiway lines, lamps, stands | © OpenStreetMap contributors | ODbL |
| Carriageways, pavements, kerbs, markings, street furniture | Geoportal Berlin, Straßenbefahrung 2014 | dl-de/zero-2-0 |
| Lamps, trees, building ages, building use and storeys | Geoportal Berlin: Öffentliche Beleuchtung, Baumbestand, Gebäudealter, ALKIS | dl-de/zero-2-0 |
| Roof colour, grass and soil | Geoportal Berlin, TrueDOP 2026 | dl-de/zero-2-0 |
| Streets outside the survey, shops, entrances, rail, tram and bus lines, water, parks | © OpenStreetMap contributors | ODbL 1.0 |
| Ground: `asphalt_04`, `concrete_pavement`, `cobblestone_square`, `pavement_04`, `large_square_pattern_01`, `floor_pattern_02`, `gravel_floor_02`, `leafy_grass`, `park_dirt` | Poly Haven | CC0 |
| Façades: drawn by `build_facades.py` with `white_plaster_02`, `concrete_wall_008`, `brick_wall_006`, `gravel_stones` | Poly Haven | CC0 |
| Houses around Alexanderplatz (`src/city/CityHouses.js`): outlines and heights | Geoportal Berlin, LoD2 and TrueDOP 2026 | dl-de/zero-2-0 |
| The same houses: storeys, window rhythm and colours looked up in one panorama of the square (2016, by n8aktiver) and two photos (2024, by 20Jakob09) on Panoramax; no picture is in the game | Panoramax | CC BY-SA 4.0 |
| Skies (HDRI, picture + brightness map, `tools/city/build_sky.py`): `kloofendal_43d_clear_puresky`, `kloofendal_48d_partly_cloudy_puresky`, `kloofendal_overcast_puresky`, `belfast_sunset_puresky`, `qwantani_night_puresky` | Poly Haven | CC0 |
| Light under ground and indoors (HDRI): `metro_vijzelgracht`, `comfy_cafe` | Poly Haven | CC0 |
| Leaves and twigs: drawn by `tools/city/build_leaves.py`; trees in the distance: photographed from our own shapes by `tools/city/build_trees.mjs` | own work | – |
| Weather of this moment | Deutscher Wetterdienst, through Bright Sky (brightsky.dev) | DWD open data |
| Official bathing places (`src/data/swim.js`) | Geoportal Berlin, Badestellen | dl-de/zero-2-0 |
| Live radio in the car: the public streams of the stations themselves (list in `src/systems/CarRadio.js`); nothing is stored or passed on | the broadcasters | – |

The tiles are a database derived from OpenStreetMap and are therefore available under the ODbL as well (branch `city-tiles`).

## Tools in the game (22 Dec 2026)
Basis Universal transcoder (`public/assets/basis/`), Binomial LLC, Apache 2.0, as shipped with three.js.

## Encounters and finds (22 Dec 2026)
Old photos (`public/assets/finds/`): Photochrom prints of Berlin, c. 1890–1900, Detroit Publishing Co. / Photoglob Zürich, Library of Congress, Prints and Photographs Division, Photochrom Prints Collection — no known restrictions on publication. Cropped and made smaller.
Graffiti (`src/street/GraffitiArt.js`) and street props (`src/street/EncounterKit.js`): own work. Street music (`src/systems/StreetMusic.js`): worked out in code, own patterns; the violin plays the start of the prelude BWV 1007 by J. S. Bach (public domain).

## Look of the stations (`src/data/stationLooks.js`, 22 Dec 2026)
Colours, tiles, pillars and ceilings were rebuilt in code from written descriptions: berliner-untergrundbahn.de and the German Wikipedia articles on the stations. No photo or text of these sites is in the game.

## Hills (`public/assets/city/h/`, 22 Dec 2026)
Geoportal Berlin, digital terrain model DGM1 — dl-de/zero-2-0 (`tools/city/build_heights.py`).

## City sounds (`public/assets/sound/`, 22 Dec 2026)
Field recordings from Radio Aporee ::: Maps on the Internet Archive, shortened, evened out and made into loops. Public Domain Mark unless noted.

| File | Recording | By |
|---|---|---|
| `square` | [Birds and announcements, Station Alexanderplatz](https://archive.org/details/aporee_66411_76782) | Peter Stets |
| `traffic` | [Peak traffic rhythms, Otto-Braun-Straße](https://archive.org/details/aporee_54353_62175) | Peter Cusack |
| `lights` | [Waiting to cross, Wollankstraße](https://archive.org/details/aporee_58490_67114) | Peter Cusack |
| `tram` | [Close tram, Björnsonstraße](https://archive.org/details/aporee_58524_77212) | Peter Cusack |
| `rumble` | [Train over the bridge, Wollankstraße](https://archive.org/details/aporee_58519_67147) | Peter Cusack |
| `yard` | [The Hinterhof, Hiddenseer Straße](https://archive.org/details/aporee_47918_54470) | Peter Cusack |
| `park` | [Dawn chorus, Volkspark Prenzlauer Berg](https://archive.org/details/aporee_63516_73086) | Peter Cusack |
| `night` | [City roar at night, Fauler See](https://archive.org/details/aporee_66672_77096) | Peter Cusack |
| `bells` | [12 noon bells, Wollankstraße](https://archive.org/details/aporee_58491_67116) | Peter Cusack |
| `u-platform` | [U8 platform, Alexanderplatz, 10 pm](https://archive.org/details/aporee_54381_62204) | Peter Cusack, CC BY 3.0 |
| `s-platform` | [Platform ambience, S-Bahn Wedding](https://archive.org/details/aporee_62802_72250) | Peter Stets |
| `door-s` | [Door signal, S-Bahn Warschauer Straße](https://archive.org/details/aporee_66496_76901) | Peter Stets |
| `s-ride` | [1 minute S-Bahn trip](https://archive.org/details/aporee_15074_17578) | Thijs Geritz |
| `cafe` | [Terrace Café Maibach](https://archive.org/details/aporee_14805_17267) | Thijs Geritz |

## Aerial photo

Digitale farbige TrueOrthophotos 2024 (DOP20RGBI), Geoportal Berlin, Datenlizenz Deutschland – Zero – Version 2.0. Changed: smaller, a little more contrast, land outside Berlin painted in.

## Places on the ground

Pitches, playgrounds, garden houses, pools, piers, works of art, memorials, markets, building colours: © OpenStreetMap contributors (ODbL), extract by BBBike. Playgrounds and building structure 2024: Geoportal Berlin, Datenlizenz Deutschland – Zero – Version 2.0. All shapes are our own.

## What kind of shop it is

Where OpenStreetMap only says "shop" or "food", the kind comes from Overture Maps places, release 2026-12-16.0 (© Overture Maps Foundation, overturemaps.org; data by Meta and Microsoft, CDLA-Permissive-2.0, and Foursquare, Apache 2.0). Only the kind was taken over, for 3,091 shops; names and places stay those of OpenStreetMap.

## Timetable and ways

`public/assets/city/timetable.json` and `lines.json`: VBB Verkehrsverbund Berlin-Brandenburg, GTFS open data (https://www.vbb.de/vbbgtfs), CC BY 4.0. Changed: one normal week (Wed 10, Fri 12, Sat 6 and Sun 7 February 2027), only the lines of the game, times packed.
`public/assets/city/nav/` and `w2/` (networks of streets and paths for the navigation) and `rails_1.json` (missing viaduct tracks): © OpenStreetMap contributors (ODbL), extract by BBBike.

## Districts

Everything in `src/districts/` is drawn in code for this game, from the outlines and heights of the official building model (Geoportal Berlin, dl-de/zero-2-0) and OpenStreetMap (ODbL). Murals, posters, music and texts there are our own. No logos, no photos of artworks.

## Song and programme of the radio stations

`api/now.js` reads what the broadcasters publish themselves (text in the stream, the "now playing" of their player, their programme page) and shows it as it is. Nothing is stored beyond a cache of 25 seconds.

## Physics

Rapier (https://rapier.rs) by Dimforge, Apache License 2.0, unchanged (`@dimforge/rapier3d-compat` 0.21.0; the licence text is in the package). Tyres and springs are our own.

## Movement of people

`public/assets/people/motion.bin`: walking and standing cut from 100STYLE by Ian Mason, Sebastian Starke and Taku Komura (https://zenodo.org/records/8127870), CC BY 4.0. Shortened, thinned out and put on our own skeleton by `tools/people/build_motion.py`.

## Voices in the street

`public/assets/voices`: made with Qwen3-TTS VoiceDesign (Apache License 2.0) from descriptions in words, never after a real person (`tools/people/voices.py`, `pack_voices.py`). The lines are our own.
