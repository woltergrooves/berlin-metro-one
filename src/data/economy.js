// Berlin Life — economy: every amount of money that is a rule, in one place (roadmap 8f, block C). Cents. Code names a key, never an amount of its own.
// Where the numbers come from: ECONOMIE-getallen.md and ECONOMIE-prijzen.md in the project (24 Dec 2026). What a coffee or a ticket for a boat costs stays with the scene that sells it.
// tools/economy/check.mjs holds the wages against each other (euros an hour from door to door), runs weeks of the Späti and finds jobs that pay more than SMALL without standing here.

/** WORK: name · who pays when · steps [after so many times, pay, tips on average, real seconds from door to door, times a day, times a week]. Pay is what good, ordinary work brings (Work.js: 0.6 to 1.15 times).
 *  when: now · friday · later (Deniz: two days)       made: 1 = in the game. The others stand here for the steps that build them, so that their pay is not invented twice. */
export const WORK = {
  desk: { name: 'Addresses typed at home', when: 'friday', made: 1, steps: [[0, 700, 0, 150, 1, 7], [10, 1300, 0, 180, 1, 7], [30, 1850, 0, 210, 1, 7]] },
  food: { name: 'Food courier', when: 'now', made: 1, steps: [[0, 800, 250, 245, 4, 28], [15, 1450, 500, 330, 3, 21], [60, 2250, 800, 420, 2, 14]] },
  parcel: { name: 'Parcels for Miro', when: 'now', made: 1, steps: [[0, 1850, 300, 450, 2, 14], [10, 3050, 650, 540, 2, 14], [30, 4300, 900, 660, 1, 7]] },
  nightbox: { name: 'Night box for Deniz', when: 'later', made: 1, steps: [[0, 3050, 0, 430, 1, 7], [6, 4150, 0, 450, 1, 7], [15, 6100, 0, 560, 1, 7]] },
  yildiz: { name: 'Späti Yıldız', when: 'now', made: 1, steps: [[0, 1600, 300, 330, 1, 7], [2, 2150, 550, 380, 1, 7], [5, 3050, 950, 430, 1, 7], [12, 4000, 1200, 480, 1, 7]] },
  market: { name: 'Market stall', when: 'now', made: 1, steps: [[0, 2400, 300, 420, 1, 2], [3, 3050, 500, 420, 1, 2], [8, 4000, 800, 420, 1, 2]] },
  taxi: { name: 'Somebody who waves', when: 'now', made: 1, steps: [[0, 1450, 250, 435, 3, 21]] },
  door: { name: 'At the door', when: 'now', made: 1, steps: [[0, 1600, 250, 270, 1, 4], [3, 2400, 300, 320, 1, 4], [8, 3500, 650, 360, 1, 4], [25, 5450, 950, 430, 1, 4]] },
  dj: { name: 'Dj', when: 'now', made: 1, steps: [[0, 2700, 500, 370, 1, 4], [4, 3850, 800, 370, 1, 4], [12, 4800, 1300, 370, 1, 4], [25, 6700, 1750, 480, 1, 4]] },
  extra: { name: 'Extra', when: 'now', made: 1, steps: [[0, 2700, 300, 450, 1, 5], [4, 3500, 500, 450, 1, 5], [8, 4300, 500, 450, 1, 5], [20, 5600, 650, 480, 1, 5]] },
  queue: { name: 'Standing in line', when: 'now', made: 1, steps: [[0, 1750, 150, 400, 1, 6], [5, 2400, 300, 400, 1, 6]] },
  flyers: { name: 'Flyers', when: 'later', made: 1, steps: [[0, 3200, 0, 600, 1, 7], [5, 3700, 0, 540, 1, 7], [15, 4800, 0, 600, 1, 7]] },
  courier: { name: 'Parcel courier', when: 'friday', slip: 1, step: '9', steps: [[0, 2800, 300, 480, 2, 12], [10, 4250, 550, 660, 1, 6], [25, 5450, 650, 660, 1, 6], [60, 8000, 1100, 780, 1, 6]] },
  kutsche: { name: 'Kutsche', when: 'friday', made: 1, steps: [[0, 2000, 400, 435, 2, 14], [10, 2550, 550, 400, 3, 21], [40, 3200, 700, 390, 3, 21], [120, 4650, 1100, 420, 2, 14]] },
  paper: { name: 'A story for the Seitenflügel', when: 'friday', made: 1, steps: [[0, 2600, 0, 480, 1, 2], [3, 3400, 0, 480, 1, 2], [6, 4200, 0, 480, 1, 2]] },
  tarek: { name: 'Painting for Tarek', when: 'friday', made: 1, steps: [[0, 2500, 0, 480, 1, 3], [4, 3750, 0, 560, 1, 3], [10, 5000, 0, 640, 1, 3], [20, 7500, 0, 780, 1, 3]] },
  bvg: { name: 'U-Bahn driver', when: 'friday', slip: 1, made: 1, steps: [[0, 3200, 0, 480, 1, 5], [3, 4100, 0, 520, 1, 5], [10, 5450, 150, 600, 1, 5], [30, 6900, 250, 600, 1, 5]] },
  fundbuero: { name: 'Lost property office', when: 'friday', slip: 1, made: 1, steps: [[0, 1700, 250, 420, 2, 10], [6, 2700, 500, 450, 1, 5], [15, 4000, 650, 500, 1, 5], [30, 6100, 950, 600, 1, 5]] },
  gig: { name: 'A hand for an evening', when: 'now', made: 1, steps: [[0, 1900, 250, 330, 3, 6], [6, 2300, 350, 330, 3, 6], [18, 2700, 450, 330, 3, 6]] },
  bar: { name: 'Bar', when: 'now', made: 1, steps: [[0, 1450, 650, 420, 1, 7], [3, 1900, 1450, 420, 1, 7], [10, 2400, 2400, 420, 1, 7], [25, 3350, 3500, 480, 1, 7]] },
  // these four want a diploma (LEARN, life/Years.js)
  praxis: { name: 'At the desk of the practice', when: 'friday', made: 1, needs: 'medic', steps: [[0, 2600, 0, 300, 1, 5], [6, 3600, 0, 330, 1, 5]] },
  coach: { name: 'Trainer in the gym', when: 'now', made: 1, needs: 'coach', steps: [[0, 2200, 400, 280, 1, 6], [6, 3000, 700, 300, 1, 6]] },
  keeper: { name: 'Looking after the animals', when: 'now', made: 1, needs: 'keeper', steps: [[0, 2000, 200, 280, 1, 6], [6, 2800, 300, 300, 1, 6]] },
  teach: { name: 'Teaching in the evening', when: 'friday', made: 1, needs: 'degree', steps: [[0, 3600, 0, 320, 1, 5], [6, 5000, 0, 360, 1, 5]] },
  // careers with a roster (data/careers.js); the step is given by the boss
  club: { name: 'Dritte Schicht', when: 'now', made: 1, steps: [[0, 2000, 250, 330, 1, 5], [3, 2900, 300, 330, 1, 5], [8, 3600, 600, 330, 1, 5], [15, 4300, 700, 330, 1, 5], [25, 4950, 800, 330, 1, 5]] },
  kitchen: { name: 'Nurhan’s grill', when: 'now', made: 1, steps: [[0, 1500, 150, 330, 1, 5], [3, 2100, 300, 330, 1, 5], [8, 2800, 400, 330, 1, 5], [15, 3500, 500, 330, 1, 5], [25, 4200, 500, 330, 1, 5]] },
  service: { name: 'Restaurant Ottokar', when: 'now', made: 1, steps: [[0, 1150, 500, 330, 1, 5], [3, 1600, 900, 330, 1, 5], [8, 2100, 1200, 330, 1, 5], [15, 2600, 1500, 330, 1, 5], [25, 3250, 1500, 330, 1, 5]] },
  hotel: { name: 'Hotel Hinnerk', when: 'friday', made: 1, steps: [[0, 1260, 300, 330, 1, 5], [3, 1800, 300, 330, 1, 5], [8, 2300, 500, 330, 1, 5], [15, 2800, 600, 330, 1, 5], [25, 3130, 900, 330, 1, 5]] },
  backstage: { name: 'Theater im Hof', when: 'later', made: 1, steps: [[0, 2200, 0, 330, 1, 5], [3, 2900, 0, 330, 1, 5], [8, 3600, 0, 330, 1, 5], [15, 4200, 0, 330, 1, 5], [25, 4760, 0, 330, 1, 5]] },
  trade: { name: 'Auction house Zenk', when: 'friday', made: 1, steps: [[0, 1560, 0, 330, 1, 5], [3, 2300, 0, 330, 1, 5], [8, 3000, 0, 330, 1, 5], [15, 3700, 0, 330, 1, 5], [25, 4400, 0, 330, 1, 5]] },
  crafts: { name: 'Radek’s workshop', when: 'friday', made: 1, steps: [[0, 1560, 0, 330, 1, 5], [3, 2300, 0, 330, 1, 5], [8, 3000, 0, 330, 1, 5], [15, 3700, 0, 330, 1, 5], [25, 4400, 0, 330, 1, 5]] },
  music: { name: 'Tonkeller', when: 'now', made: 1, steps: [[0, 1700, 250, 330, 1, 5], [3, 2500, 400, 330, 1, 5], [8, 3300, 600, 330, 1, 5], [15, 4100, 800, 330, 1, 5], [25, 4900, 900, 330, 1, 5]] },
  promoter: { name: 'Promoter', when: 'later', made: 1, steps: [[0, 4150, 0, 600, 1, 4], [3, 6700, 0, 700, 1, 3], [10, 12000, 800, 900, 1, 2], [20, 20000, 1600, 1200, 1, 1]] },
};
/** LIBRARY at the Luisenbad: days = how long you may keep a book, most = how many at once, card = the reader's card, late = for a book and day too late, cap = never more than this for one book. */
export const LIBRARY = { days: 28, most: 4, card: 1000, late: 30, cap: 600 };
/** A job you did not do yesterday brings a tenth more; three kinds of work in one week bring this once. The worst and the best day are paid like this. */
export const FRESH = 0.1, THREE = 1000, QUALITY = [0.6, 1.15];
/** Small work in the districts pays what stands in its scene, but never more than this. */
export const SMALL = 2650;

/** Rent a week, deposit. rosa = Sommer's flat at Rosa-Luxemburg-Platz: who has less than `poor` on a Monday never owes more than `cap` there. */
export const HOMES = { rosa: { rent: 10000, cap: 30000, poor: 10000 }, wg: { rent: 7000, deposit: 14000, cleaner: 1500 }, klein: { rent: 13000, deposit: 39000 }, gross: { rent: 32000, deposit: 96000 } };

/** Your own Späti. demand, weather, charm: how much people want it, how much the weather and the decoration count (tuned with the weeks in check.mjs).
 *  price: [from this name in Neukölln, all at once, first part or null]; week = what goes from the till to Günay every Monday until the rest is paid. */
export const SPAETI = { price: [[-4, 240000, null], [8, 195000, 60000], [25, 150000, 30000], [55, 120000, 20000]], week: 7500, rent: 3000, till: 60000, tab: 6000, demand: 0.55, weather: 0.5, charm: 0.4, wage: { heinz: 420, nesrin: 640, tarik: 820 }, back: 0.7 };

/** Tickets of the BVG. The Abo goes every `weeks` weeks. */
export const BVG = { ab: 400, short: 280, abo: 6300, weeks: 4, fine: 6000 };

/** Fines by level of the police: at least, part of what you own above `free`, at most. Never more than `once` of your money in one go. */
export const FINES = { free: 50000, once: 0.5, level: [null, [0, 0, 30000], [16000, 0.01, 50000], [28000, 0.02, 90000], [45000, 0.04, 180000], [90000, 0.07, 400000]] };

/** The week: settled on a Monday, after so many played minutes and own days since the last one. After a visit to friends (step 14) `late` days are enough. */
export const WEEK = { played: 2880, days: 6, late: 9, friday: 4 };

/** HOUSE: the story of the house (roadmap 24; life/House.js). Every sum comes once in a life.
 *  dear = rent a week eight weeks after the strip of paper · box, more = what lies in the little box, and with the second one · shoebox = for Herr Brandt's fuses · strip = Rolf's forty centimetres (without papers)
 *  pension = first payment, the rest after the letter about the ears · down = your own part of the whole house (142,500 with a loan): when the strip has been sold, normally, when it is in a bad state or in the newspaper · week = what ten rents leave you after bank and roof */
export const HOUSE = { dear: 29000, box: 2500000, more: 600000, shoebox: 1500000, strip: 800000, pension: [100000, 831600], down: [3200000, 2400000, 1800000], week: 10000 };

/** CARS you can own (roadmap 13c; houses and cars cost a tenth of the real price, what they burn costs what it costs).
 *  price · week = tax, insurance, wear · use = litres (or kWh) for 100 km · burns: petrol, diesel, power · loss = % of its worth a week · kutsche = times the pay of a ride, 0 = they will not have it
 *  boot = how many things of the bag it holds, in tens · klass = for races (13d) · cost = times the price of a repair or a respray (13d) */
export const CARS = {
  banger: { price: 24000, week: 1400, use: 7.5, burns: 'petrol', loss: 0.5, kutsche: 0, boot: 1, klass: 'D', cost: 0.6 },
  city: { price: 45000, week: 1500, use: 6, burns: 'petrol', loss: 0.5, kutsche: 1, boot: 1, klass: 'D', cost: 0.8 },
  taxi: { price: 60000, week: 2200, use: 6.8, burns: 'diesel', loss: 0.5, kutsche: 1.1, boot: 2, klass: 'C', cost: 0.9 },
  stroke: { price: 70000, week: 800, use: 8, burns: 'petrol', loss: 0, kutsche: 0, boot: 1, klass: 'E', cost: 0.8 },
  estate: { price: 75000, week: 1900, use: 5.8, burns: 'diesel', loss: 0.5, kutsche: 1.05, boot: 3, klass: 'C', cost: 0.9 },
  hatch: { price: 128000, week: 1700, use: 5.8, burns: 'petrol', loss: 0.5, kutsche: 1.05, boot: 1, klass: 'C', cost: 1 },
  van: { price: 140000, week: 2400, use: 8.8, burns: 'diesel', loss: 0.5, kutsche: 0, boot: 4, klass: 'D', cost: 1.1 },
  volt: { price: 165000, week: 1300, use: 15, burns: 'power', loss: 0.6, kutsche: 1.1, boot: 1, klass: 'C', cost: 1 },
  family: { price: 269000, week: 2200, use: 6.8, burns: 'petrol', loss: 0.5, kutsche: 1.15, boot: 3, klass: 'C', cost: 1.1 },
  cabrio: { price: 280000, week: 1200, use: 11, burns: 'petrol', loss: 0, kutsche: 1, boot: 1, klass: 'C', cost: 1.4 },
  hot: { price: 320000, week: 2700, use: 8.5, burns: 'petrol', loss: 0.5, kutsche: 1.1, boot: 2, klass: 'B', cost: 1.3 },
  saloon: { price: 382000, week: 2000, use: 17, burns: 'power', loss: 0.6, kutsche: 1.3, boot: 3, klass: 'B', cost: 1.4 },
  suv: { price: 450000, week: 3000, use: 9.2, burns: 'petrol', loss: 0.6, kutsche: 1.2, boot: 4, klass: 'C', cost: 1.4 },
  coupe: { price: 650000, week: 3800, use: 10.5, burns: 'petrol', loss: 0.5, kutsche: 1.15, boot: 1, klass: 'A', cost: 1.8 },
  sport: { price: 1200000, week: 5500, use: 13, burns: 'petrol', loss: 0.4, kutsche: 1.15, boot: 1, klass: 'S', cost: 2.4 },
  super: { price: 2400000, week: 9500, use: 16.5, burns: 'petrol', loss: 0.3, kutsche: 1, boot: 0, klass: 'S+', cost: 3 },
};
/** Keeping a car. litre: cents for a litre or a kWh · fill = one step at the pump, tank = so many steps go in · permit = parking near home, a week · ticket = a day somewhere else inside the Ring · fine, odds a day, most a week
 *  sell = part of its worth that you get back, never more than that part of what you paid · haggle = at most off the price · can = five litres brought to you · tow = to your own door · dent = part of its worth each dent takes, up to `dents` */
export const MOTOR = { litre: { petrol: 184, diesel: 206, power: 55 }, fill: 2000, tank: 3, permit: 250, ticket: 400, fine: 4000, odds: 0.3, most: 2, sell: 0.85, haggle: 0.1, can: 2500, tow: 4500, bring: 1200, dent: 0.012, dents: 0.35, owe: 4 };
/** What a repair costs (roadmap 13d), times CARS[k].cost: [in the garage, second-hand parts and your own hands]. A whole bill is never more than `most` of the price of the car. */
export const REPAIR = { scratch: [1200, 800], dent: [2500, 1200], lamp: [1800, 800], window: [2800, 1500], bumper: [4500, 1800], door: [6000, 2500], pull: [5500, 3000], smoke: [8000, 4000], engine: [24000, 13000], most: 0.35 };
/** What a change costs, times CARS[k].cost. back = part of it that you see again when you sell the car · weeks = how long sports tyres last · engine: stage 1, and stage 2 on top of it */
export const TUNE = { back: 0.25, weeks: 12, paint: { gloss: 25000, matt: 25000, metal: 40000, pearl: 40000 }, rims: 12000, tint: 4000, wing: 6000, glow: 8000, stick: 1500, low: 11000, tyres: { sport: 9000, winter: 6000 }, brakes: 13000, exhaust: 9000, engine: [0, 22000, 48000] };

/** LIVE: flats and houses all over Berlin (roadmap 13e). The rent is the real one of 2025 for a week, buying costs a tenth. Cents for a square metre in an ordinary district, times AREAS, times the floor.
 *  m2 · rent · price (0 = not for sale) · own = what the house costs its owner a week, as a part of the price · deposit = weeks of rent · bays = cars in the garage · let: may somebody else live there */
export const LIVE = {
  wg: { m2: 14, rent: 1095, price: 0, own: 0, deposit: 2, bays: 0 },
  platte: { m2: 62, rent: 440, price: 52900, own: 0.0017, deposit: 3, bays: 0 },
  altbau: { m2: 72, rent: 422, price: 58000, own: 0.0015, deposit: 3, bays: 0 },
  loft: { m2: 95, rent: 582, price: 72200, own: 0.0016, deposit: 3, bays: 1 },
  dak: { m2: 105, rent: 628, price: 91200, own: 0.0014, deposit: 3, bays: 2 },
  water: { m2: 70, rent: 597, price: 72200, own: 0.0017, deposit: 3, bays: 1 },
  villa: { m2: 190, rent: 0, price: 45000, own: 0.0027, deposit: 0, bays: 4 },
};
/** What living costs in a district, 1 = in the middle. */
export const AREAS = { Mitte: 1.15, 'Prenzlauer Berg': 1.11, Friedrichshain: 1.08, Kreuzberg: 1.08, Charlottenburg: 1.08, Schöneberg: 1.06, Wilmersdorf: 1.04, Pankow: 0.96, Moabit: 0.95, Neukölln: 0.92, Wedding: 0.9, Gesundbrunnen: 0.88, Köpenick: 0.9, Lichtenberg: 0.9, Treptow: 0.88, Siemensstadt: 0.84, Reinickendorf: 0.82, Gropiusstadt: 0.8, Spandau: 0.8, Hohenschönhausen: 0.79, Marzahn: 0.78, Kladow: 0.92, Wannsee: 1.12, Lichterfelde: 1.04, Dahlem: 1.18, Grunewald: 1.2 };
/** The bank and a flat. down = what you bring yourself, costs = the part of that for the notary and the tax, week = part of the loan you pay back each week, interest = of what is left · share = at most this part of what you earn · weeks = or so many weeks of rent on your account
 *  miss = weeks without paying until it is over · forced = what the bank gets for it then · sell = what you get for it, less the loan · haggle = at most off the price */
export const LOAN = { down: 0.2, costs: 0.05, week: 0.01, interest: 0.0025, share: 0.5, weeks: 10, miss: 4, forced: 0.85, sell: 0.95, haggle: 0.04 };
/** Letting a flat of your own: net = what is left of the rent, most = so many at the same time, tax above `free` a week · every = weeks between two letters from the tenant. */
export const LET = { net: 0.65, most: 5, free: 24000, tax: 0.25, every: 3 };
/** PETS (roadmap 13g): what the shelter asks, a bag of food (it lasts `bag` days), the tax on dogs every `weeks` weeks (€120 a year in Berlin, a twelfth each time), the vet. */
export const PETS = { fee: { dog: 12000, cat: 6000 }, food: { dog: 650, cat: 550 }, bag: 6, tax: 1000, weeks: 4, vet: 2500, toy: 390 };
/** Health: what you pay at the chemist after the doctor, the gym for a day and for four weeks. The doctor costs nothing: you are insured. */
export const HEALTH = { pills: 500, day: 600, month: 2400, weeks: 4 };
/** Learning: cents a lesson (less than nothing = they pay you), lessons, minutes of the clock, how many of five questions have to be right at the end. */
export const LEARN = { aid: { cost: 3500, n: 1, min: 120, pass: 3 }, keeper: { cost: 2000, n: 4, min: 90, pass: 3 }, coach: { cost: 2500, n: 5, min: 90, pass: 3 }, medic: { cost: -1200, n: 8, min: 120, pass: 4 }, degree: { cost: 1500, n: 12, min: 90, pass: 4 } };
/** PERMITS (roadmap 40): the red card (service.berlin.de 324295) and the examination § 34a (ihk.de/berlin): the fee, and once more. pass: so many of six have to be right before you may talk. */
export const PERMITS = { food: 3000, door: 20000, resit: 10000, pass: 4 };
/** GUARD (roadmap 24b): what Herr Wuttke asks, the small licence (service.berlin.de 330238; half of it comes back when you are refused), a fine for what you may not carry. */
export const GUARD = { tierspray: 1290, schlaeger: 2900, stock: 3500, knall: 13900, runden: 690, licence: 9200, back: 4600, days: 3, fine: 9000 };
/** What things cost that nobody writes a receipt for (data/drugs.js), once each: on the street, `club` = weed from the growers' club with a card for four weeks. Drinks stand with the bar and the Späti. fine = having some on you, by how hard the law is about it. */
export const HIGH = { price: { weed: 1000, speed: 1000, xtc: 1000, mush: 1200, mmc: 2500, coke: 4500, ket: 2500, lsd: 1000, ghb: 600, heroin: 1500 }, club: 700, card: 2000, weeks: 4, week: 3, fine: { soft: 6000, hard: 15000 } };
/** Money without papers does not count from here on, and never for a flat you buy. */
/** Your own firms (roadmap 24d; PLAN-economie chapter 7). week = [worst, ordinary, best], net. need: your best name, weeks in business (your Späti counts), rides with Kutsche.
 *  size: the biggest counts whole, the next for less · cap: all of them together in a week · fresh: so many lived days after a visit it runs by itself, then `fade` a day less · open: with a problem lying there · boss: the manager's share · back: what a buyer pays. */
export const FIRMS = {
  garage: { price: 240000, week: [-4000, 20000, 30000], name: 25, weeks: 4 }, taxi: { price: 320000, week: [-6000, 24000, 36000], name: 25, rides: 40 }, club: { price: 600000, week: [-12000, 30000, 45000], name: 55, weeks: 8 },
  size: [1, 0.8, 0.6, 0.5], cap: 75000, fresh: 3, fade: 0.2, open: 0.75, most: 2, boss: 0.15, back: 0.7,
};
/** A painting that is not yours (roadmap 24e; PLAN-economie chapter 9): [least, most] for taking it and for changing it over · copy, days = the forger · wait = lived days of quiet afterwards · seen = works looked at closely before Zwirner knows you · most = longest side in cm · cop = how often a buyer is a policeman, for an ordinary and a famous one · raid = a week, with it on your wall */
export const HEIST = { sell: [840000, 1960000], swap: [700000, 1680000], copy: 120000, days: 4, wait: 28, seen: 20, most: 220, cop: [0.28, 0.45], raid: 0.12, fine: 150000, reward: 180000 };
/** The big job (roadmap 24c; PLAN-economie chapter 9): [least, most] of your own part, by the way you do it · full = how much of what lies there makes the most · wait, rest = lived days of quiet after it worked and after it did not · from, late = lived day from which Rosi speaks to you, with and without a past · fine = what the letter asks when they caught you · level = of the police · rosi = her part, out of yours · lie = what you keep when they believe you */
export const COUP = { quiet: [126000, 238000], trick: [98000, 182000], fire: [168000, 336000], full: 11, wait: 14, rest: 7, from: 9, late: 14, fine: { quiet: 55000, trick: 40000, fire: 85000 }, level: { quiet: 4, trick: 3, fire: 4 }, rosi: 0.25, lie: 1.25, jar: 90 };
/** Boats (roadmap 27): an hour or two on the water, one that is yours, its place at the jetty a week, somebody who fetches the boat when you got out elsewhere. */
export const WATER = { swan: 1500, row: 1200, raft: 4500, own: 85000, week: 1200, fetch: 500, trips: 3 };
export const PAPERS = 200000;
/** A night in a hotel (roadmap 13h). Your own flat costs €100 for a whole week, so a home always pays. */
export const HOTEL = { hostel: 2500, pension: 5500, grand: 18000 };
