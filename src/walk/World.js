// Berlin Life — walk/World: makes everything that lives in the city and tells it about the rest: cars, police, people, things to do, districts.
import { cars } from '../state/Cars.js';
import { CityDrive } from '../city/CityDrive.js';
import { CityPlay } from '../city/CityPlay.js';
import { CityPolice } from '../city/CityPolice.js';
import { CityBodies } from '../city/CityBodies.js';
import { CityNight } from '../city/CityNight.js';
import { Life } from '../life/index.js';
import { CityPoints } from '../city/CityPoints.js';
import { Districts } from '../districts/index.js';
import { CityFairs } from '../city/CityFairs.js';
import { CityPlaces } from '../city/CityPlaces.js';
import { CityRoofs } from '../city/CityRoofs.js';
import { Decks } from '../life/Decks.js';
import { CityToday } from '../city/CityToday.js';
import { CityLost } from '../city/CityLost.js';
import { CityDays } from '../city/CityDays.js';
import { Encounters } from '../street/Encounters.js';
import { regie } from '../systems/Regie.js';
import { Finds } from '../street/Finds.js';
import { you } from './Player.js';
import { cityOf } from './LatLon.js';
import { game, city, local, setPos } from './City.js';
import { busy } from './Feet.js';
import { placeNow } from './Doors.js';
import { title } from './Frame.js';
import { give, mount, park, resetCam } from './Wheels.js';
import { below2 } from './Ride.js';
import { fly } from './Flight.js';
import { goTo, stopWay, stopJob } from './Way.js';
import { trains, board } from './Airport.js';
import { room, shop, through, goInside, goOutside, goOn } from './Rooms.js';
import { action, showBar, fade } from './Screen.js';

export let ground2 = null, fairs = null, quarters = null, roofs = null, today = null, lost = null, days = null, decks = null;   // decks: the car parks · ground2: yards, markets, playgrounds (CityPlaces.js) · quarters: the districts · days: special days
export let drive = null, play = null, points = null, life2 = null, finds = null;
export let law = null, bodies = null, night2 = null, mine2 = null;   // what follows when you hurt somebody or take a car (CityBodies.js, CityPolice.js)
export function makePlay() { drive ||= new CityDrive(city); if (!law) { law = city.law = new CityPolice({ city, game, drive: () => drive, life2: () => life2, at: local, say: t => game.ui?.notify?.(t), out: () => { if (drive.kind === 'car') park(); if (drive.left) drive.left.locked = true; } }); bodies = law.bodies = new CityBodies({ city, drive: () => drive, law: () => law, life2: () => life2 }); } play ||= new CityPlay({ city, me: () => { const [x, z] = local(); return { x, z }; }, vehicle: () => (drive.hired ? 'hired' : drive.kind), speed: () => drive.speed, bumps: () => drive.bumps, mine: () => drive.mine && { klass: cars.klass(drive.mine.c) }, go: (x, z, name) => goTo(x, z, name, { hold: true }), stop: stopJob, notify: t => game.ui?.notify?.(t) }); if (!night2) { const S = () => globalThis.BerlinStreet; night2 = new CityNight({ city, play, drive: () => drive, law: () => law, life2: () => life2, say: t => game.ui?.notify?.(t), earn: (c, what, o) => S()?.earn(c, what, o), pay: (c, what, o) => S()?.charge(c, what, o), go: (x, z, n) => goTo(x, z, n, { hold: true }), stop: stopJob, give }); law.onLost = () => night2.garage?.hint(); } if (!points) { points = new CityPoints({ city, game, play, cityOf, goHome: door => mine2?.goHome(door) || goInside({ kind: 'flat', name: 'Home' }, door) }); points.near = () => placeNow?.n || null; } if (!life2) { life2 = new Encounters({ city, game, cityOf, go: goTo, stop: stopJob, points: () => points }); finds = new Finds({ city, game, enter: through }); ground2 = new CityPlaces({ city, game, finds, enter: through, title }); fairs = new CityFairs({ city, game, ground: () => ground2, life2: () => life2 }); quarters = new Districts({ city, game, enterRoom: (make, name, door) => goInside({ kind: 'district', name, make }, door), leaveRoom: () => you.inside && goOutside(), /** from one room straight into another */ nextRoom: (make, name, door) => goOn({ kind: 'district', name, make }, door), /** trains under the airport (Airport.js) */ airport: () => ({ trains, board }), through, go: goTo, stop: stopJob, life2: () => life2, ground: () => ground2, finds: () => finds, fairs: () => fairs, title, drive: () => drive }); globalThis.BerlinStreetLife = life2; regie.watch('talk', () => !!life2?.talk || !!mine2?.first?.talker?.on || !!mine2?.kutsche?.talker?.on || !!mine2?.cars?._t?.on || !!mine2?.homes?._t?.on || !!mine2?.town?.talking || !!mine2?.kiez?.talking || !!room?.talker?.on); regie.watch('chase', () => !!law?.after); regie.watch('drive', () => !you.riding && drive?.kind === 'car' && !drive.hired); regie.watch('ride', () => !!you.riding || !!below2?.on); regie.watch('work', () => !!play?.job); drive.hurry = () => play?.job?.kind === 'night' || play?.job?.kind === 'race' && play.job.step > 0; roofs = new CityRoofs({ city, game, yards: () => ground2.doors, perch: o => { const a = you.perch; you.perch = o; if (o) { setPos(...o.start); game.player.yaw = o.yaw + Math.PI; game.player.pitch = 0; } else if (a) action('', null); }, through, today: () => today }); let deck = null; decks = drive.fleet2 = new Decks({ city, game, drive: () => drive, cars: () => mine2.cars, mount, setPos, foot: () => !you.riding && !you.inside && !you.auto && !you.perch && !fly?.on && !ground2?.act, perch: o => { if (o || you.perch === deck) { you.perch = deck = o; if (!o) action('', null); } } }); today = new CityToday({ city, game, title, go: (x, z, n) => goTo(x, z, n) }); lost = new CityLost({ city, game, title, stop: () => { stopJob(); stopWay(); }, teleport: (x, z) => globalThis.BerlinWalk3D.teleport(x, z), home: () => { const h = points?.homeDoor(); return h && [h.x, h.z]; } }); days = new CityDays({ city, game }); mine2 = new Life({ city, game, life2: () => life2, points: () => points, drive: () => drive, law: () => law, play: () => play, goInside, goOutside, inside: () => you.inside, room: () => room, door: () => shop, at: local, goTo, mount, give, resetCam, setPos: (...q) => setPos(...q), showBar: () => showBar(true), stop: stopJob, say: t => game.ui?.notify?.(t), fade, ground: () => ground2, title, busy: () => busy() || !!you.riding || !!you.perch || !!life2?.talk, teleport: (x, z) => globalThis.BerlinWalk3D.teleport(x, z) }); } }
