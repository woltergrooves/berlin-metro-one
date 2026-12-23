// Berlin Life — which drawing, colours and letters belong to which neighbourhood. One line: name | drawing | colours a b c | letters.
// Colours (those of the game): Y yellow B U-blue G S-green R brick red T brown S grey P petrol O orange brown L light blue V plum N dark green M rose W cream.
// Letters: a Anton s Staatliches l Limelight g Sedgwick (tag) m Permanent Marker o Oleo Script b Lobster p Pacifico f Abril k Pirata r Rye h Alfa Slab t Righteous c Chango x Orbitron j Black Ops u Bungee w Bowlby n Germania z Bangers.
export const SPEC = `
Mitte|fernsehturm|YBR|l
Museumsinsel|gate|OYP|f
Regierungsviertel|dome|LSY|s
Gendarmenmarkt|dome|POR|f
Molkenmarkt|market|ROB|k
Nikolaikirchplatz|spires|ROP|k
Nikolaiviertel|spires|ROP|k
Neukölln am Wasser|harbour|BLR|o
Fischerinsel|fish|PLO|b
Dorotheenstadt|leaf|GYR|f
Friedrichstadt|crown|YRB|f
Friedrichswerder|key|YRB|f
Luisenstadt|bike|RBY|s
Spandauer Vorstadt|arches|YRP|f
Scheunenviertel|barn|RTO|r
Rosenthaler Vorstadt|coffee|PTR|o
Oranienburger Vorstadt|loco|RSB|s
Friedrich-Wilhelm-Stadt|masks|VYR|f
Charitéviertel|dna|RBG|s
Europacity|slabs|LSB|x
Arkonakiez|tree|GTY|o
Brunnenviertel|spring|PLY|s
Weinviertel|grapes|VGT|o
Vinetakiez|bell|YSR|k
Hansaviertel|bauhaus|YSB|s
Moabit|crane|OSR|h
Beusselkiez|coffee|RTY|a
Huttenkiez|factory|RSO|h
Stephankiez|cherry|MYR|o
Lehrter Kiez|loco|BSR|s
Alt-Moabit|scale|YBR|k
Tiergarten|deer|TOG|b
Botschaftsviertel|crown|YBR|f
Wedding|rooster|ROY|h
Sprengelkiez|sail|BYR|o
Leopoldkiez|market|YRB|z
Antonkiez|barrel|TOY|r
Brüsseler Kiez|coffee|TOR|o
Afrikanisches Viertel|sunhill|GNY|c
Englisches Viertel|tea|BTR|f
Soldiner Kiez|bridge|RSP|s
Gesundbrunnen|spring|PLY|s
Humboldthain|castle|SRG|j
Prenzlauer Berg|watertower|ORP|f
Kollwitzkiez|watertower|TRG|b
Helmholtzkiez|coffee|OTR|o
Bötzowkiez|barrel|OTY|r
Winsviertel|gable|OYR|f
Gleimviertel|kite|RYB|m
Humann-Kiez|ubahn|YSR|s
Ostseeviertel|strandkorb|BYR|p
Mühlenviertel|windmill|TOY|n
Hausburgviertel|cherry|MYT|o
Eldenaer Viertel|barn|RSO|h
Ludwig-Hoffmann-Quartier|palace|PRO|f
Friedrichshain|disco|LBY|s
Boxhagener Kiez|lampold|YPR|b
Samariterviertel|record|RYS|m
Andreasviertel|slabs|OYR|t
Richard-Sorge-Viertel|gates2|OPR|s
Rudolfkiez|cable|OSY|s
Travekiez|ferry|RPY|p
Laskerkiez|disco|VLY|u
Stralau|rower|BRY|o
Mediaspree|note|VLY|x
Weinmeisterhöhe|grapes|VGT|o
Friedrichshain-Kreuzberg|bridge|RYP|s
Kreuzberg|spray|YRB|g
Bergmannkiez|market|RYB|b
Graefekiez|duck|YBR|o
Wrangelkiez|bridge|RSB|g
Reichenberger kiez|bike|PYR|m
Tempelhofer Vorstadt|horse|TKO|f
Zeitungsviertel|news|RSB|n
Ritterkiez|shield|RBY|k
Chamissokiez|lantern|YTR|f
Neukölln|neon|YPR|z
Reuterkiez|coffee|PTR|g
Schillerkiez|kite|RYB|m
Rixdorf|anvil|SOR|k
Böhmisches Dorf|church|WRT|k
Donaukiez|harbour|BLY|o
Flughafenkiez|plane|RSY|z
Körnerkiez|spring|PLO|f
Weserkiez|record|VOY|m
Rollbergviertel|barrel|TYR|r
Weiße Siedlung|slabs|SWL|t
High-Deck-Siedlung|bauhaus|OSP|t
Köllnische Vorstadt|gable|BYR|s
Gropiusstadt|bauhaus|BSY|s
Britz|windmill|TWR|r
Neu-Britz|gable|YOR|s
Hufeisensiedlung|horseshoe|BRG|s
Großsiedlung Britz|horseshoe|BRG|s
Buckow|duck|YLR|b
Buckow 1|gable|OYR|s
Buckow 2|slabs|PYO|t
Rudow|church|SRO|k
Alt-Rudow|lantern|YTR|k
Frauenviertel|crown|VMR|f
Kungerkiez|cherry|MYR|o
Alt-Treptow|harbour|BLR|o
Plänterwald|wheel|RYB|c
Baumschulenweg|tree|GTY|o
Späthsfelde|tree|NTY|o
Niederschöneweide|factory|ROB|h
Johannisthal|plane|YSR|j
Johannisthal-Süd|pines|NTG|s
Adlershof|atom|BRY|x
WISTA|atom|PYR|x
Adlershof-Süd|camera|SRB|s
Adlershof-Nord|gable|BYR|s
Altglienicke|sunhill|GNY|o
Kosmosviertel|rocket|RBY|x
Kölner Viertel|spires|SPR|k
Bohnsdorf|gable|RYB|s
Grünau|rower|RBY|b
Gartensiedlung Grünau|gable|GYR|o
Wehrmathen|pines|NTG|o
Schmöckwitz|tram|YBR|s
Karolinenhof|pines|GTN|o
Rauchfangswerder|sail|BYR|p
Krampenburg|windsail|OBR|c
An der Regattastrecke|rower|BYR|s
Köpenick|captain|BYR|o
Treptow-Köpenick|captain|BYR|o
Altstadt Köpenick|palace|PYR|k
Dammvorstadt|tram|YRB|s
Kietzer Feld|fish|BLO|b
Salvador-Allende-Viertel I|slabs|OYR|t
Salvador-Allende-Viertel II|slabs|RYO|t
Wendenschloß|ferry|YBR|p
Oberspree|rower|PYR|o
Spreeknie|bridge|SOB|s
Oberschöneweide|cable|OSY|w
Platz am Kaisersteg|crane|RSY|h
Königsplatz|tram|YRS|s
Waldowplatz|pines|NTG|o
Wuhlheide|loco|GRY|r
Müggelheim|church|WRT|k
Friedrichshagen|steamer|RYB|p
Hirschgarten|deer|TON|b
Rahnsdorf|fish|SBY|b
Neu-Venedig|rower|GRY|p
Wilhelmshagen|loco|TRY|f
Hessenwinkel|sail|RYB|p
Karlshorst|horse|TKR|f
Prinzenviertel|crown|YBR|f
Waldsiedlung Karlshorst|pines|GTN|s
Rummelsburg|harbour|OBR|h
Victoriastadt|oldtown|ROB|f
Weitlingkiez|gable|ROY|s
Sewanviertel|elephant|SMR|t
Friedrichsfelde|elephant|SMR|c
Lichtenberg|gable|YRP|h
Fennpfuhl|heron|LPO|t
Alt-Hohenschönhausen|skate|WBR|o
Neu-Hohenschönhausen|slabs|LOY|t
Villenviertel am Orankesee|duck|WBO|f
Oberseepark|heron|SBG|o
Orankeseepark|strandkorb|YBR|p
Malchow|church|TRO|k
Stadtrandsiedlung Malchow|sunflower|YNT|o
Wartenberg|corn|YTR|r
Falkenberg|barn|OTR|r
Mühlengrund|windmill|SOR|t
Krummer Pfuhl|duck|YPO|c
Vincent-van-Gogh-Straße|palette|YBR|m
Weißensee|camera|SOR|l
Komponistenviertel|note|KVY|f
Pankow|crown|GYR|f
Alt-Pankow|market|GYR|k
Florakiez|tulip|RYM|o
Kissingenviertel|spa|PLR|f
Munizipalviertel|palace|ROB|f
Niederschönhausen|palace|OYG|f
Majakowskiring|key|RSY|n
Schönholz|pines|NTG|o
Nordend|sunflower|YGT|o
Heinersdorf|watertower|RTS|k
Rosenthal|tram|YSG|o
Wilhelmsruh|duck|YBR|f
Blankenfelde|barn|RTG|r
Französisch Buchholz|carrot|OGO|f
Buchholz-West|gable|YGR|s
Blankenburg|sunflower|YGT|k
Anlage Blankenburg|sunflower|OGR|o
Karow|heron|SBO|r
Karow-Nord|gable|OYB|s
Buch|dna|BRG|s
Nordisches Viertel|lighthouse|RYB|t
Blumenwinkel|tulip|MYR|p
Bremer Höhe|key|RBY|o
Wohnstadt Carl Legien|bauhaus|BWR|s
Reinickendorf|fox|OPR|h
Alt-Reinickendorf|church|ORS|k
Wittenau|church|SBR|k
Alt-Wittenau|bell|YOR|k
Borsigwalde|loco|KRY|h
Borsigsiedlung|loco|RSY|s
Tegel|steamer|WRB|p
Alt-Tegel|steamer|YRB|p
Tegel-Süd|plane|YBR|j
Freie Scholle|sunflower|YGT|o
Waidmannslust|deer|OTN|b
Cité Foch|coffee|BRY|f
Hermsdorf|gable|GOR|f
Alt-Hermsdorf|church|WOR|k
Waldseeviertel|duck|YGR|o
Seebadviertel|strandkorb|RYB|p
Frohnau|leaf|GYR|o
Lübars|horse|TKO|r
Alt-Lübars|horse|OTR|r
Märkisches Viertel|heron|LPO|t
Rollbergsiedlung|sunhill|GNY|t
Großsiedlung Siemensstadt|bauhaus|SBR|s
Heiligensee|anvil|SBR|k
Alt-Heiligensee|church|TBR|k
Konradshöhe|pines|NTG|p
Tegelort|ferry|RBY|p
Hausotter-Kiez|gable|RYO|s
Lettekiez|oldtown|YRO|s
Schillerhöhe|book|RSB|n
Holzhauser Markt|lampold|OBR|s
Charlottenburg|palace|PYR|f
Charlottenburg-Wilmersdorf|palace|GYR|f
Charlottenburg-Nord|bauhaus|YSB|s
Siedlung Charlottenburg-Nord|bauhaus|OSP|s
City West|ruin|OYV|l
Savignyplatz|book|GRY|l
Breitscheidplatz|ruin|TRY|l
Wittenbergplatz|bag|YRB|l
Ernst-Reuter-Platz|atom|BYR|s
Alt-Lietzow|church|WRO|k
Danckelmannkiez|market|GYR|o
Fasanenkiez|rooster|TOP|f
Spreestadt Charlottenburg|slabs|LPS|x
Westend|stadium|SLG|f
Neu-Westend|stadium|OYG|f
Villenkolonie Westend|castle|WOP|f
Witzleben|funkturm|RYB|l
Ruhleben|ubahn|YRS|s
Halensee|moon|YBR|l
Grunewald|boar|TOG|h
Wilmersdorf|sunhill|YGN|f
Güntzelkiez|coffee|VTR|l
Rheingauviertel|grapes|GNT|f
Schmargendorf|castle|ROP|k
Schweizer Viertel|mountain|SGR|o
Schöneberg|disco|VLY|l
Nollendorfkiez|rainbow|RYB|l
Winterfeldtkiez|market|OYR|b
Akazienkiez|leaf|GYT|o
Crellekiez|cherry|RYM|o
Bayerisches Viertel|shield|BLW|k
Rote Insel|gasometer|KRY|h
Friedenau|typewriter|PSR|f
Gartenstadt|gable|GYR|o
Tempelhof|plane|BLY|j
Tempelhof-Schöneberg|plane|BRY|s
Gartenstadt Neu-Tempelhof|gable|YGR|o
Mariendorf|horse|OKR|r
Alt-Mariendorf|church|SRO|k
Marienpark|sphere|YRB|x
Marienfelde|sunhill|GNT|o
Alt-Marienfelde|church|SOR|k
Stadtrandsiedlung Marienfelde|gable|RGY|o
Lichtenrade|barrel|OTY|r
Alt-Lichtenrade|fish|OPR|k
Lichtenrader Revier|barrel|RTY|h
John-Locke-Siedlung|slabs|BRL|t
Großsiedlung Kamenzer Damm|slabs|GYO|t
Volksparksiedlung Lichtenrade|tree|GTO|o
Großwohnsiedlung Waldsassener Straße|slabs|OYG|t
Steglitz|bag|RBY|f
Steglitz-Zehlendorf|leaf|GRY|f
Südende|cherry|MYT|f
Lankwitz|deer|TOR|f
Lichterfelde|glider|RSG|f
Lichterfelde West|castle|ORP|f
Lichterfelde Ost|tram|RYG|r
Giesensdorf|church|SOR|k
Lilienthal Siedlung|glider|YGR|o
Thermometersiedlung|thermo|BYR|t
Schwarzwaldsiedlung|bell|TOR|k
Dahlem|thatch|YOG|o
Zehlendorf|leaf|GYT|f
Schönow|duck|YGO|o
Düppel|pig|MTR|k
Schlachtensee|rower|GRY|p
Nikolassee|castle|TRG|k
Onkel Toms Hütte|pines|GTN|s
Krumme Lanke|pines|NTG|p
Waldsiedlung Krumme Lanke|pines|GON|n
Wannsee|sail|BYR|p
Stolpe (Wannsee)|church|SPR|k
Nikolskoe|bell|YPR|k
Klein Glienicke|bridge|SGL|f
Klein-Glienicke|palace|OYG|f
Pfaueninsel|peacock|PGY|b
Heckeshorn|harbour|BYR|p
Alsen|castle|WPO|f
Teltow|carrot|WGO|r
Seehof|strandkorb|OBR|p
Spandau|citadel|RSY|k
Spandau-West|gable|ROY|s
Altstadt|oldtown|ROY|k
Kolk|key|TRY|k
Neustadt|oldtown|YOB|s
Stresow|loco|BSY|s
Wilhelmstadt|bridge|OYB|f
Haselhorst|factory|SOB|h
Reichsforschungssiedlung Haselhorst|bauhaus|RSB|s
Siemensstadt|factory|RPY|x
Alt-Siemensstadt|factory|OSB|s
Siedlung Siemensstadt|gable|RSB|s
Eiswerder|firework|RYB|m
Quartier Eiswerder|firework|YRB|m
Quartier Haveleck|sail|RSB|s
Wasserstadt Spandau|harbour|YLR|s
Maselake Nord|sail|PYO|s
Maselake-Zentrum|harbour|PSR|s
Hakenfelde|boar|TRG|h
Waldsiedlung Hakenfelde|boar|OTG|o
Falkenhagener Feld|slabs|YRO|t
Siedlung Obstallee|cherry|WYR|t
Rudolf-Wissell-Siedlung|slabs|PYL|t
Klosterfelde|book|RTY|k
Tiefwerder|duck|WBY|o
Pichelsdorf|sail|YOB|p
Heerstraße Nord|slabs|LBY|t
Staaken|gable|ROG|k
Gartenstadt Staaken|gable|OYG|k
Siedlung Hahneberg|citadel|STG|j
Albrechtshof|loco|GSY|s
Gartenstadt Falkenhöh|gable|YBR|o
Falkenhöh|gable|BRY|o
Bocksfelde|sunflower|YGT|r
Gatow|corn|YTR|k
Hohengatow|sunflower|YGT|o
Landstadt Gatow|plane|SBR|j
Kladow|ferry|WGR|p
Groß Glienicke|sail|WRG|p
Marzahn|windmill|OWB|t
Marzahn-Hellersdorf|slabs|OBY|t
Alt-Marzahn|windmill|TWR|k
Marzahn-Ost|slabs|RYL|t
Marzahn-Mitte|slabs|YBO|t
Marzahn-Süd|slabs|GYO|t
Springpfuhl|heron|LGR|t
Hellersdorf|slabs|PYR|t
Alt-Hellersdorf|barn|TOY|r
Alte Hellersdorfer Straße|slabs|SOY|t
Kienberg-Viertel|mountain|GYR|t
Grabenviertel|key|OBY|t
Hellersdorfer Graben|heron|SPY|t
Gelbes Viertel|slabs|YOW|u
Rotes Viertel|slabs|ROY|u
Branitzer Karree|slabs|BYL|t
Rathaus-Viertel|palace|SRB|s
Kastanienallee|leaf|OYT|o
Kaulsdorf|church|WRG|k
Kaulsdorf-Nord|slabs|LOR|t
Kaulsdorf Süd|duck|YBN|o
Kaulsdorf-Süd|duck|YBN|o
Mahlsdorf|sunflower|YGT|f
Mahlsdorf Nord|gable|GRY|o
Mahlsdorf Süd|pines|GTN|o
Mahlsdorf-Süd|pines|GTN|o
Siedlung Eisengrund|moon|SYR|o
Biesdorf|castle|OYR|f
Biesdorf-Nord|gable|YGR|o
Biesdorf-Süd|ubahn|YSB|s
Alt-Biesdorf|church|OSR|k
Schliemann-Siedlung|key|YOR|n
Paul-Hertz-Siedlung|bauhaus|YSR|s
Louise-Schröder-Siedlung|bauhaus|RSY|s
Friedrich-Ebert-Siedlung|bauhaus|WRY|s
Heimatviertel|gable|OTG|o
Bismarckviertel|shield|SRY|k
Tiroler Viertel|mountain|SNR|k
Rheinisches Viertel|grapes|VGO|f
Thüringer Viertel|pines|NTO|k
Westfälisches Viertel|horse|TSR|k
Siegener Viertel|anvil|SRY|n
Ostpreußenviertel|heron|SOY|n
Malerviertel|palette|RBY|m
Märchenviertel|frog|GRY|c
Blumenviertel|tulip|RYV|p
Parkviertel|tree|GTY|f
Gründerviertel|factory|YRB|s
Arminiuskiez|market|RYG|h
Berlin-Ahrensfelde|corn|YTG|t
Dammfeld|sunflower|YGT|o
Carlsgarten|tulip|YRM|o
Grüne Stadt|tree|GTY|s
Grüne Aue|sunhill|GNO|o
Habichtshorst|sunhill|YNG|o
Biesenhorst I|sunflower|OGR|o
Metropolitan Park|slabs|SBL|x
Neues Gartenfeld|cable|BSY|x
Neuland|corn|OTG|o
Bergstücken|sunhill|ONG|o
Röntgental|atom|SBR|o
Brunnenplatz|scale|ROB|k
Gartenstadt Falkenberg|palette|OBG|p
Arkenberge|mountain|GSY|o
Alt-Bohnsdorf|church|ORS|k
Altglienicker Höhe|sunhill|NYG|o
Preußensiedlung|gable|YBR|k
Falkenhöhe|sunflower|YGT|o
Klosterviertel|spires|RTS|k
Ceciliengärten|cherry|MYR|f
Riehmers Hofgarten|horse|OYP|f
Spektefeld|sunhill|GLY|o
Planufer|harbour|BYR|o
Paul-Lincke-Ufer|sail|BRY|p
Oranienplatz|spring|OLR|f
Rio-Reiser-Platz|note|RYK|m
Moritzplatz|ubahn|YBR|s
Kollwitzplatz|market|RYG|b
Helmholtzplatz|thermo|ORL|s
Böhmisch-Rixdorf|barn|WRT|k
Richardplatz|anvil|OSR|k
Karl-Marx-Straße|neon|RYB|z
Hackescher Markt|arches|RYP|f
Savignyplatz|lampold|VYR|l
Zoologischer Garten|elephant|GYR|c
Breitscheidplatz|church|SPB|s
Kantstraße|news|RYB|s
`;
const HEX = { Y: '#f0c419', B: '#1b4b9a', G: '#2f8a4e', R: '#b8322a', T: '#8a5a3c', S: '#98a0a8', P: '#2f7f7c', O: '#cf7f33', L: '#86b4d6', V: '#6d4580', N: '#28563a', M: '#dc8f92', W: '#f6f4ec', K: '#33373d' };
const FONT = { a: 'anton^', s: 'staatliches^', l: 'limelight^', g: 'sedgwick-ave-display', m: 'permanent-marker', o: 'oleo-script', b: 'lobster', p: 'pacifico', f: 'abril-fatface', k: 'pirata-one', r: 'rye', h: 'alfa-slab-one', t: 'righteous', c: 'chango', x: 'orbitron', j: 'black-ops-one^', u: 'bungee^', w: 'bowlby-one^', n: 'germania-one', z: 'bangers^' };
/** A place without a line of its own: a fair guess from its name, until somebody gives it one. */
const GUESS = [[/^Alt-|dorf$/, 'church|SRO|k'], [/wald|forst|heide/i, 'pines|GTN|o'], [/see|werder|ufer|hafen|wasser/i, 'sail|BYR|p'], [/garten|scholle|kolonie/i, 'sunflower|YGT|o'], [/platz/i, 'lantern|YTR|f'], [/kiez/i, 'coffee|PTR|o'], [/viertel|stadt/i, 'oldtown|ROY|s'], [/./, 'gable|YRB|s']];
export const rules = new Map(SPEC.trim().split('\n').map(l => { const [n, ...r] = l.split('|'); return [n, r.join('|')]; }));
export function look(name) { const r = rules.get(name) || GUESS.find(g => g[0].test(name))[1], [motif, c, f] = r.split('|'), F = FONT[f]; return { name, motif, col: [...c].map(k => HEX[k]), font: F.replace('^', ''), up: F.endsWith('^'), guess: !rules.has(name) }; }
