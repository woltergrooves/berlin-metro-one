import { Jungle } from './jungle.js';
import { DOOR } from './glass.js';
export const ITEMS = [];
export function create(ctx) { return { update() {}, at(x, z) { return Math.hypot(x - DOOR.at[0], z - DOOR.at[1]) < 5 ? { text: 'jungle', fn: () => ctx.enterRoom(() => new Jungle(ctx, {}), 'Großes Tropenhaus', { x: DOOR.at[0], z: DOOR.at[1], yaw: DOOR.yaw }) } : null; }, sleep() {}, status: () => ({}) }; }
