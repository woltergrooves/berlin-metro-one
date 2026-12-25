// Berlin Life — every name on globalThis that the game needs, and why it is one (docs/FOUNDATION.md, Names on globalThis). tools/owner/check.mjs refuses any other.
// A name belongs here only when an ordinary import cannot do it: the parts load at different moments (BootSequence.js), or they need each other.
// Something that is only for the console or for a tool goes into the drawer instead: (globalThis.BerlinDev ??= {}).Thing = thing;
export const NAMES = {
  // the game and its big parts: they arrive one after the other while the game loads
  __berlinMetroGame: 'the game itself (core/Game.js), for everything that loads before it exists',
  BerlinCoreReady: 'the start is over: the tools wait for it',
  BerlinDev: 'the drawer for the console and the tools; nothing in the game reads it',
  BerlinRender: 'light, quality and time of day of the picture (state/RenderBase.js)',
  BerlinState: 'overview of the save (state/GameState.js)',
  BerlinSaveSlots: 'which save is being played; the wallet and the title screen are there before the rest',
  BerlinWalk3D: 'the open city (street/Walk3D.js); the metro and the telephone work without it',
  BerlinLines: 'the lines that have arrived so far, each from its own file (lines/)',
  BerlinRealService: 'the timetable of the metro (systems/RealService.js)',
  BerlinStreet: 'buying, earning, bag and places (street/Places.js), used by all districts',
  BerlinStory: 'your life: jail, homes, cars, chats (life/index.js); a save without it plays on',
  BerlinStreetLife: 'the scenes in the street (street/Encounters.js), once the city is there',
  BerlinToday: 'counts for the task of the day (city/CityToday.js)',
  BerlinFinds: 'the collection (street/Finds.js), once the city is there',
  // telephone, bag, sound: started in the background, each may be late or missing
  BerlinPhoneNetz: 'planner of the BVG app', BerlinPhoneSkin: 'opens an app of the telephone', BerlinMarket: 'the app Depot fills it in later (systems/MarketPage.js)', BerlinTalk: 'the talk with Hoff',
  BerlinWheel: 'the item wheel', BerlinJump: 'the jump button', BerlinMoves: 'gestures; needs the wardrobe, and the wardrobe needs it', BerlinRadio: 'the car radio', BerlinCitySound: 'the sounds of the street',
  // these need each other
  BerlinSelf: 'used by the texts in data/years.js, which it loads itself', BerlinYears: 'the same',
  // only there with some settings, or only while testing
  BerlinPostFX: 'the effects of Ultra', BerlinHeights: 'hills can be switched off', BerlinSurroundings: 'the old map around U2 and U8', BerlinStationProfiles: 'the looks of U2 and U8', BerlinSpeedTest: 'the speed test holds other things still',
};
