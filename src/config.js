export const CONFIG = {
  player: {
    eyeHeight: 1.68,
    speed: 5.2,
    lookSensitivity: 0.0042,
    maxPitch: Math.PI * 0.43,
  },
  render: {
    fogNear: 48,
    fogFar: 175,
    stationStreamRadius: 2,
  },
  train: {
    stationSpacing: 180,
    approachDistance: 58,
    approachSpeed: 15,
    cruiseSpeed: 25,
    openDelaySeconds: 0.55,
    doorOpenSeconds: 5.6,
    departDelaySeconds: 0.9,
    terminalDwellSeconds: 8,
    recycleDelaySeconds: 0.8,
    localLoopDelaySeconds: 2,
    maxLocalStopsAway: 1,
    reverseInitialDelaySeconds: 10,
    estimatedRideSeconds: 9.5,
    tracks: {
      ruhleben: -4.05,
      pankow: 9.45,
    },
  },
  economy: {
    startingCents: 8500,
  },
};
