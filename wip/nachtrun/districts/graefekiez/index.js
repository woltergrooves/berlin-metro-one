// Berlin Life — district Graefekiez, Landwehrkanal and Oranienplatz, a quarter inside Kreuzberg. What belongs in here: docs/DISTRICTS.md.
//   plots, houses, rows  tenement houses on their surveyed outlines · town  synagogue, old hospital, department stores · michael  church and Engelbecken
//   canal, boot  the canal from below and the trip by rubber dinghy · small  boule, pumps, box, turtles, garden, bath · rooms  ship and café · live  what is awake
//   stories  people, scenes and words · lib  walls, brick, water, sounds
import { HOUSES } from './rows.js';
import { SKIP } from './plots.js';
import { CHURCH, BECKEN, SKIP_CH } from './michael.js';
import { HOSPITAL, SYNAGOGE, STORES, SKIP_SY, SKIP_OP } from './town.js';
import { LOON, MOORED } from './canal.js';
import { SMALL } from './small.js';
import { create } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default {
  id: 'graefekiez', name: 'Graefekiez and Landwehrkanal', x: 420, z: 2450, r: 1200, skip: [...SKIP, ...SKIP_CH, ...SKIP_SY, ...SKIP_OP],
  marks: [...HOUSES, CHURCH, BECKEN, HOSPITAL, SYNAGOGE, STORES, LOON, MOORED, ...SMALL], create, scenes, queued, regulars, lines, kiez, sight, items: [['grk-honig', 'Honey from Moritzplatz', 600, '🍯']],
};
