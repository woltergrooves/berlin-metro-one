// Berlin Life — House: what the house at Rosa-Luxemburg-Platz costs you, and what it brings, once its story has moved on (roadmap 24). Read by HomeBase.js and life/First.js; the section `house` is written by life/House.js.
//   rosaRent()     what Sommer's flat costs a week now: 100 euros, the market rent eight settled weeks after you opened the box, nothing when the house is yours or somebody else has the key
import { HOMES, HOUSE } from '../data/economy.js';
import { money } from './Money.js';
import { readSection } from './Store.js';
import { week } from './Week.js';

const h = () => readSection('house') || {};
export const rosaRent = () => { const q = h(); return q.gone || q.own ? 0 : q.dear && week.n >= q.dear ? HOUSE.dear : HOMES.rosa.rent; };
// Ten rents, less the bank, the roof and Detlef's wall. Only for weeks that were really played (Week.js)
week.onSettled(() => { if (h().own) money.earn(HOUSE.week, { label: 'Ten rents, after the bank and the roof', where: 'Rosa-Luxemburg-Platz', src: 'house', kind: 'biz' }); });
