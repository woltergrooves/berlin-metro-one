// Berlin Life — carNames: what the cars you can own are called (roadmap 13c). ONE switch for the whole game: makes, types and years come only from here; the models carry no signs.
//   OWN    invented, always allowed. This is what is on now.
//   REAL   real makes. Only when nobody but the player can open the game (the page and the repository are public today). Leave it null until then; the same keys as in OWN.
// [make, type, year]
export const OWN = {
  banger: ['Colonel', 'Meridian', 1984], city: ['Fips', '1.1', 1995], taxi: ['Kranich', '200 D', 1988], stroke: ['Pappel', '601', 1978],
  estate: ['Colonel', 'Kontor', 1987], hatch: ['Juno', 'Zwo', 2014], van: ['Packesel', '35', 1979], volt: ['Floh', 'E', 1969],
  family: ['Juno', 'Familia', 2012], cabrio: ['Lindau', 'Sprint', 1967], hot: ['Rasant', '16V', 1990], saloon: ['Nordlicht', 'S', 2023],
  suv: ['Juno', 'Koloss', 2016], coupe: ['Lindau', 'Coupé', 2008], sport: ['Rasant', 'Speciale', 1996], super: ['Goblin', 'V12', 2021],
};
export const REAL = null;
const L = k => (REAL || OWN)[k] || OWN[k];
export const make = k => L(k)[0], nameOf = k => `${L(k)[0]} ${L(k)[1]}`, yearOf = k => L(k)[2];
