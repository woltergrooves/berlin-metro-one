// The delivery job from a conversation: the same job as the parcel on the street (DeliveryJobs.js owns packages, payment and deadlines).
const here=(game,station)=>!!game.player?.__walk3d && globalThis.BerlinWalk3D?.near?.()===station;
export function acceptBaselineJob(game,station) {
  return station==='Alexanderplatz' && here(game,station) && !!game.kurier?.accept() && game.metroEconomy?.activeDelivery?.from==='Alexanderplatz';
}
export function finishBaselineJob(game,station) {
  return here(game,station) && game.kurier?.active()?.to===station && game.kurier.finish();
}
