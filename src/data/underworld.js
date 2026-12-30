// Berlin Life — what goes on in the street after dark (24 Dec 2026, roadmap 8e): the garage and its list, the races, the jumps. Texts and places only.
// Used by CityGarage.js, CityNightRace.js and CityStunts.js. City metres. A balloon holds at most 35 words.

// ── Cars to order: Kfz Nowack, a hall in a yard off Vulkanstraße (a = the way the door looks) ──
export const HALL = { x: 5290, z: -890, a: -Math.PI / 2, name: 'Kfz Nowack', street: 'Vulkanstraße' };
export const MODEL = { car_hatch: 'hatchback', car_wagon: 'estate', car_old: 'old saloon', car_suv: 'SUV', car_sedan: 'saloon', car_van: 'van' };
// the paints of the cars in the street (CityLife PAINT) by the name people have for them
export const PAINTS = { red: ['#7a1f22'], blue: ['#1f3050', '#0f1b2c'], green: ['#27443a'], beige: ['#b9b4a6', '#d9c79a'], black: ['#17191d', '#22252a', '#33373d'], silver: ['#c9ccce', '#a9adb1'], white: ['#eeeeea', '#e9e9e6'] };
export const paintOf = hex => Object.keys(PAINTS).find(k => PAINTS[k].includes(hex)) || '';
/** The nearest car to one of these stations is the one Biggi has heard about. */
export const NEAR = ['Eberswalder Straße', 'Savignyplatz', 'Südstern', 'Rathaus Schöneberg', 'Mehringdamm', 'Weberwiese', 'Birkenstraße', 'Bayerischer Platz', 'Pankow', 'Rathaus Neukölln', 'Greifswalder Straße', 'Görlitzer Bahnhof', 'Mierendorffplatz', 'Leopoldplatz', 'Samariterstraße', 'Güntzelstraße', 'Senefelderplatz', 'Eisenacher Straße', 'Alt-Tempelhof', 'Voltastraße', 'Residenzstraße', 'Boddinstraße', 'Sophie-Charlotte-Platz', 'Schlesisches Tor'];
export const PAY = [22000, 27000, 33000];   // cents, first to third car of the week (PLAN-economie, chapter 9: €180 to €435 for a car)
export const HINT = '📱 Unknown number: “Nice driving. Biggi, Kfz Nowack, Vulkanstraße. The light is always on.”';
export const BIGGI = {
  call: ['Door is open. Wipe your feet.', 'If it is the brakes, take a number.'],
  first: '“You are standing in my light. Brakes, or are you lost?”',
  offer: '“Every week I need three cars. Certain ones. I do not ask where they come from. You do not ask where they go.”',
  rules: '“No dents, that is money. No witnesses, that is more money. And if you bring me the police, the door stays shut. I have a very heavy door.”',
  no: '“Suit yourself. The tram back is across the yard.”',
  list: ['“First one: %.”', '“Then %.”', '“And the difficult one: %. I would not take that one at lunchtime.”'],
  again: '“Those are the ones. In a week I will have changed my mind.”',
  done: '“That was the list. Give me a week. Go home, eat something green.”',
  hot: '“Not with them behind you! Lose them first.”',
  wrong: ['“Pretty. Not on my list.”', '“What am I supposed to do with that? Put flowers in it?”', '“Wrong colour, wrong car, right hall. One out of three.”'],
  paid: { clean: ['“Not a scratch. Who taught you that?”', '“I could sell this to a dentist.”'], seen: ['“It drives. Somebody saw you, though. That comes off the price.”', '“Lovely car. Half of Berlin is looking for it.”'], bent: ['“Did you bring it here or did you throw it?”', '“I ordered a car, not a tin of tomatoes.”'] },
};

// ── Races at night. One street a night; the way from start to finish is looked up by car ──
export const RACES = [
  { id: 'kma', name: 'Karl-Marx-Allee', from: 'Strausberger Platz', to: 'Magdalenenstraße' },
  { id: 'juni', name: 'Straße des 17. Juni', from: [-2300, 330], to: 'Ernst-Reuter-Platz' },
  { id: 'siemens', name: 'Siemensdamm', from: 'Jakob-Kaiser-Platz', to: 'Paulsternstraße' },
  { id: 'tempel', name: 'Tempelhofer Damm', from: 'Ullsteinstraße', to: 'Platz der Luftbrücke' },
  { id: 'heer', name: 'Heerstraße', from: 'Theodor-Heuss-Platz', to: [-12700, 760] },
  { id: 'danziger', name: 'Danziger Straße', from: 'Eberswalder Straße', to: 'Frankfurter Tor' },
  { id: 'sonnen', name: 'Sonnenallee', from: 'Hermannplatz', to: 'Sonnenallee' },
  { id: 'gneisenau', name: 'Gneisenaustraße', from: 'Südstern', to: 'Bülowstraße' },
  { id: 'mueller', name: 'Müllerstraße', from: 'Reinickendorfer Straße', to: 'Kurt-Schumacher-Platz' },
  { id: 'residenz', name: 'Residenzstraße', from: 'Osloer Straße', to: 'Paracelsus-Bad' },
  { id: 'bundes', name: 'Bundesallee', from: 'Spichernstraße', to: 'Walther-Schreiber-Platz' },
  { id: 'hohenzollern', name: 'Hohenzollerndamm', from: 'Fehrbelliner Platz', to: [-8500, 4700] },
  { id: 'rudow', name: 'Neuköllner Straße', from: 'Britz-Süd', to: 'Rudow' },
  { id: 'hellersdorf', name: 'Hellersdorfer Straße', from: 'Kaulsdorf-Nord', to: 'Hönow' },
  { id: 'tierpark', name: 'Am Tierpark', from: 'Friedrichsfelde', to: [7900, 3900] },
  { id: 'spandau', name: 'Am Juliusturm', from: 'Haselhorst', to: 'Siemensdamm' },
  { id: 'gatow', name: 'Gatower Straße', from: 'Rathaus Spandau', to: [-15200, 1500] },
  { id: 'dahlem', name: 'Clayallee', from: 'Oskar-Helene-Heim', to: 'Fehrbelliner Platz' },
  { id: 'prenzlauer', name: 'Prenzlauer Allee', from: 'Rosa-Luxemburg-Platz', to: [2300, -4200] },
  { id: 'koepenick', name: 'Bahnhofstraße', from: [11450, 7150], to: [9100, 9000] },
];
export const HOURS = [22, 3.5], NIGHTS = [2, 5], STAKES = [2000, 5000, 10000];   // Wednesdays and Saturdays
export const DRIVERS = [['Kuba', 'car_old', '#7a1f22'], ['Sina', 'car_hatch', '#e9e9e6'], ['Big Ferdi', 'car_suv', '#17191d'], ['Lou', 'car_sedan', '#1f3050'], ['Akif', 'car_wagon', '#27443a'], ['Nele', 'car_hatch', '#b9b4a6']];
export const RAFIK = {
  walk: ['“On foot? Respect. But no. Come back with something that has wheels.”', '“The race is for cars. You can hold my tea if you like.”'],
  hello: '“Tonight % to the end, as far as it goes. Three others. Winner takes nearly everything, second gets the stake back. What are you in for?”',
  poor: '“Your pockets say no.”', off: '“Smart. Boring, but smart.”', go: '“Line up behind the flag. When I shout, you drive. And if you see blue lights, you have never met me.”',
  win: ['“I knew it! I bet on the others, but I knew it!”'], late: '“You missed it. Next time another street.”',
};

// ── Jumps: x, z = the lip, a = the way you jump. All on open ground that a car can reach, with room to land ──
const D = Math.PI / 12;
export const RAMPS = [
  ['oberland', 'Behind the airfield', -110, 6050, 0], ['vulkan', 'Vulkanstraße', 5345, -1180, 12 * D], ['raw', 'Revaler Straße', 2915, 1460, D], ['wriezen', 'Wriezener Karree', 2200, 1030, 4 * D],
  ['lehrter', 'George-Stephenson-Straße', -3005, -1630, 5 * D], ['olympia', 'Trakehner Allee', -11335, 595, 14 * D], ['tegel', 'The old taxiway', -8245, -3760, 15 * D], ['nobel', 'Nobelstraße', 3380, 6530, 23 * D],
  ['wilhelmin', 'Wilhelminenhofstraße', 8195, 7295, 12 * D], ['paulstern', 'Paulsternstraße', -10625, -2735, 11 * D], ['sued', 'Schöneberger Straße', -2480, 5630, 9 * D], ['maerkische', 'Märkische Allee', 9175, -2695, 8 * D],
].map(([id, name, x, z, a]) => ({ id, name, x, z, a }));
