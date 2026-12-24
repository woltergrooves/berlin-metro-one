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
  queue: { name: 'Standing in line', when: 'now', step: '9', steps: [[0, 1750, 150, 400, 1, 6], [5, 2400, 300, 400, 1, 6]] },
  flyers: { name: 'Flyers', when: 'later', step: '9', steps: [[0, 3200, 0, 600, 1, 7], [5, 3700, 0, 540, 1, 7], [15, 4800, 0, 600, 1, 7]] },
  courier: { name: 'Parcel courier', when: 'friday', slip: 1, step: '9', steps: [[0, 2800, 300, 480, 2, 12], [10, 4250, 550, 660, 1, 6], [25, 5450, 650, 660, 1, 6], [60, 8000, 1100, 780, 1, 6]] },
  kutsche: { name: 'Kutsche', when: 'friday', step: '9c', steps: [[0, 2000, 400, 435, 2, 14], [10, 2550, 550, 400, 3, 21], [40, 3200, 700, 390, 3, 21], [120, 4650, 1100, 420, 2, 14]] },
  tarek: { name: 'Painting for Tarek', when: 'friday', step: '24', steps: [[0, 2500, 0, 480, 1, 3], [4, 3750, 0, 560, 1, 3], [10, 5000, 0, 640, 1, 3], [20, 7500, 0, 780, 1, 3]] },
  bvg: { name: 'U-Bahn driver', when: 'friday', slip: 1, step: '25', steps: [[0, 3200, 0, 480, 1, 5], [3, 4100, 0, 520, 1, 5], [10, 5450, 150, 600, 1, 5], [30, 6900, 250, 600, 1, 5]] },
  fundbuero: { name: 'Lost property office', when: 'friday', slip: 1, step: '25', steps: [[0, 1700, 250, 420, 2, 10], [6, 2700, 500, 450, 1, 5], [15, 4000, 650, 500, 1, 5], [30, 6100, 950, 600, 1, 5]] },
  bar: { name: 'Bar', when: 'now', step: '25', steps: [[0, 1450, 650, 420, 1, 7], [3, 1900, 1450, 420, 1, 7], [10, 2400, 2400, 420, 1, 7], [25, 3350, 3500, 480, 1, 7]] },
  promoter: { name: 'Promoter', when: 'later', step: '25', steps: [[0, 4150, 0, 600, 1, 4], [3, 6700, 0, 700, 1, 3], [10, 12000, 800, 900, 1, 2], [20, 20000, 1600, 1200, 1, 1]] },
};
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
