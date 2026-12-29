// Berlin Life — opstartvolgorde (Fase 1, stap 6)
//
// Eén lijst van alles wat het spel laadt, in volgorde. De metro komt met de kern mee: core/Game.js maakt metro/Metro.js.
//
// Drie soorten regels — laat dat onderscheid staan, de volgorde/timing hangt ervan af:
//   await import(x)                 → laden en wachten tot het klaar is (verplicht; fout = opstart stopt)
//   await import(x).catch(log)      → laden en wachten; bij een fout gaat de opstart door
//   import(x).catch(log)            → alleen starten, niet wachten (laadt op de achtergrond verder)

const log = label => e => console.error(`[Metro] ${label} disabled`, e);
const logLife = label => e => console.error(`[Berlin Life] ${label}`, e);

// ── 1. Titelscherm, GLB-modellen, veilige save-basis ─────────────────────────────
await import('../ui/TitleScreen.js');   // title and main menu: they work before the rest is there
const { Loading } = await import('../ui/LoadingScreen.js'), { device } = await import('../state/Device.js');
await import('../state/EnglishSaveMigration.js').catch(logLife('English save migration'));   // EN-1: old Dutch save texts → English, once
void import('../metro/TrainModels.js').then(m => { void m.TrainModels.load('U2'); void m.TrainModels.load('U8'); }).catch(logLife('Train models'));   // the trains come while you choose a save
await import('../people/Crowd.js').catch(logLife('People'));   // people: models, movement, crowds (22 Dec 2026)
await import('../systems/SafeSave.js');

// ── 2. Save-keuze, portemonnee en klok (Game State 2.0 stap 3 + 4) ──────────────────────────
void import('./Warm.js').then(m => m.warm()).catch(logLife('Warm'));   // fetches what every start needs while you choose
await import('../systems/SaveSlots.js');
Loading.set(4, 'Your save');
await import('../state/Wallet.js');
await import('../state/Clock.js');
await import('../state/Money.js');                   // the cash book: a line for every cent

// ── 3. Core: the game with the U2, the U8 and Alexanderplatz (src/metro/Metro.js), the texts on the screen ─
Loading.set(12, 'Stations');
const [{ Game }, { Hud }, { installHudSign }, { installGodMenu }] = await Promise.all([import('../core/Game.js'), import('../ui/Hud.js'), import('../ui/HudSign.js'), import('../ui/GodMenu.js')]);
const hud = new Hud();
let game = null;

function launch() {
  if (game) return;   // starts behind the loading card (LoadingScreen.js); SpawnPoint puts you in your place before you see anything
  hud.show(); device.play();
  game = new Game(document.querySelector('#app'), {
    leftZone: document.querySelector('#leftZone'),
    rightZone: document.querySelector('#rightZone'),
    stickBase: document.querySelector('#stickBase'),
    stickKnob: document.querySelector('#stickKnob'),
    interactButton: hud.interactButton,
    updatePlayer: player => hud.updatePlayer(player),
    updateEconomy: state => hud.updateEconomy(state),
    onInteractionFocus: interaction => hud.onInteractionFocus(interaction),
    notify: text => hud.notify(text),
  });
  installHudSign(game); installGodMenu(game); game.start();
}

// ── 4. The other lines: each its own area (src/lines/) ─────────────────────────────────────
import('../systems/RealService.js').catch(log('RealService'));   // the real timetable at every platform (23 Dec 2026)
import('../lines/U1Line.js').catch(log('U1'));
import('../lines/U3Line.js').catch(log('U3'));
import('../lines/U4Line.js').catch(log('U4'));     // U4: Nollendorfplatz ⇄ Innsbrucker Platz
import('../lines/U5Line.js').catch(log('U5'));     // U5: Hauptbahnhof ⇄ Hönow (Mijlpaal 3)
import('../lines/U6Line.js').catch(log('U6'));     // U6: Alt-Mariendorf ⇄ Kurt-Schumacher-Platz (Mijlpaal 4)
import('../lines/U7Line.js').catch(log('U7'));     // U7: Rudow ⇄ Rathaus Spandau (Mijlpaal 4)
import('../lines/U9Line.js').catch(log('U9'));     // U9: Osloer Straße ⇄ Rathaus Steglitz
import('../lines/S5Line.js').catch(log('S5'));     // S-Bahn Stadtbahn: Westkreuz ⇄ Ostkreuz (Fase 45 deel a)
import('../lines/S41Line.js').catch(log('S41'));   // S-Bahn Ringbahn S41/S42: 27 stations
import('../lines/S1Line.js').catch(log('S1'));     // S-Bahn S1: Anhalter Bahnhof ⇄ Schöneberg
import('../lines/S2Line.js').catch(log('S2'));     // S-Bahn Nord-Süd-Bahn S2/S25/S26: Gesundbrunnen ⇄ Südkreuz
import('../systems/RouteHud.js').catch(log('RouteHud'));   // routeplanner-aanwijzing in de HUD (9 nov 2026)

// ── 5. Work, home, phone, sounds (in the background) ───────────────────────────────────────
Loading.set(24, 'Lines');
import('../systems/HomeBase.js').catch(log('home'));
import('../systems/DeliveryJobs.js').catch(log('Jobs V2'));
import('../systems/Ambience.js').then(() => import('../systems/CitySound.js')).then(() => import('../systems/CarRadio.js')).catch(log('Ambience'));   // footsteps, station hum, street, stop announcements (22 Dec 2026)
import('../ui/PhoneHud.js').catch(log('PhoneHud'));   // the same on a telephone, smaller and tidied up (29 Dec 2026)
import('../ui/HudSkin.js').catch(log('HUD skin'));   // one look for sign, departure board, hints (22 Dec 2026)
import('../systems/JobMigration.js').catch(log('Legacy job migration'));
import('../systems/HomeUpgrades.js').catch(log('Home upgrades V1'));
import('../systems/Contacts.js').catch(log('Contacts'));
import('../systems/Phone.js').catch(log('Phone'));
import('../phone/BankPage.js').catch(log('BankPage'));   // the app Bank: account, transfers, savings (state/Bank.js)
import('../systems/MarketPage.js').catch(log('MarketPage'));   // the app Depot: shares and coins
import('../systems/PhoneSkin.js').catch(log('PhoneSkin'));
import('../systems/PhoneNetz.js').catch(log('PhoneNetz'));   // BVG-app: lijnenplan + routeplanner alle lijnen (9 nov 2026)   // telefoon als echte smartphone (8 nov 2026)

// ── 6. Stadsleven: gesprekken, missies ──────────────────────────────────────────
Loading.set(34, 'City life');
await import('../systems/Conversation.js');
await import('../systems/LivingCityActions.js');
await import('../systems/CityMissions.js');

// ── 7. Kern klaar: het spel start achter het laadscherm ─────────────────────────────────────
Loading.set(44, 'Berlin'); launch();
window.BerlinCoreReady = true;

// ── 8. Stadssystemen en centrale Game State (laatste) ─────────────────────────────────────
import('../street/Places.js').catch(log('Places'));    // winkels, bezienswaardigheden, portemonnee, tas
import('../systems/ItemWheel.js').catch(log('ItemWheel'));   // springen, inventariswiel en wat je in je hand hebt
import('../systems/SpeedTest.js').catch(log('SpeedTest'));   // measures the city on this device (?speedtest)
import('../street/Walk3D.js').catch(log('Walk3D'));   // de open stad: alles boven de grond
await import('../state/GameState.js'); // Game State 2.0 stap 1: alleen lezen, laadt na alle systemen

// ── 9. Your place in the city; only then does the Start button work ────────────────────────
Loading.set(54, 'Berlin');
await (await import('../systems/SpawnPoint.js')).begin(Loading);
if (device.crashed) hud.notify('The memory was full last time. The city is drawn a little lighter now');
