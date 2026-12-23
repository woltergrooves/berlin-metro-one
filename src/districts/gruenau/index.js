import { COURSE_MARKS, COURSE_SKIP } from './course.js';
import { TOWN_MARKS, TOWN_SKIP } from './town.js';
export default { id: 'gruenau', name: 'Grünau and Schmöckwitz', x: 13800, z: 13900, r: 3480, skip: [...COURSE_SKIP, ...TOWN_SKIP], marks: [...COURSE_MARKS, ...TOWN_MARKS], create: () => ({}), scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: [] };
