export const WIDTH = 1280;
export const HEIGHT = 720;
export const GROUND_Y = 588;

export const PALETTE = Object.freeze({
  skyTop: '#2d1b36',
  skyMid: '#b84a27',
  skyLow: '#f3a447',
  sunGlow: '#ffe299',
  barnRed: '#8f241c',
  barnTrim: '#f7e5c2',
  hayGold: '#e3b242',
  hayDark: '#a6761c',
  leafRed: '#d44524',
  leafOrange: '#f08624',
  leafGold: '#f7c547',
  turkeyBody: '#6e3a1f',
  turkeyBreast: '#9b5831',
  wattleRed: '#e23428',
  beakGold: '#f5b82e',
  ovenIron: '#2c2930',
  ovenGlow: '#ff6a1a',
  knifeSteel: '#e8eef5',
  hudBg: 'rgba(26, 15, 11, 0.84)',
  hudBorder: '#e99e3d',
  textCream: '#fff6e4',
  dangerRed: '#ff3b30',
  safeGreen: '#4cd964',
});

export const STAGES = Object.freeze([
  {
    id: 0,
    name: 'STAGE 1 · GOLDEN BARNYARD',
    shortName: 'Barnyard',
    startDist: 0,
    endDist: 1000,
    baseSpeed: 315,
    knifeInterval: 2.35,
    ovenInterval: 5.4,
    farmerSpeed: 292,
    theme: 'barnyard',
  },
  {
    id: 1,
    name: 'STAGE 2 · HARVEST PANTRY',
    shortName: 'Pantry',
    startDist: 1000,
    endDist: 2100,
    baseSpeed: 365,
    knifeInterval: 1.75,
    ovenInterval: 4.3,
    farmerSpeed: 344,
    theme: 'pantry',
  },
  {
    id: 2,
    name: 'STAGE 3 · KITCHEN INFERNO',
    shortName: 'Kitchen',
    startDist: 2100,
    endDist: 3200,
    baseSpeed: 420,
    knifeInterval: 1.32,
    ovenInterval: 3.3,
    farmerSpeed: 400,
    theme: 'kitchen',
  },
]);

export const ESCAPE_GOAL_DIST = 3200;

export const PHYSICS = Object.freeze({
  gravity: 1950,
  jumpVel: -760,
  flutterGravity: 480,
  maxFlutterTime: 0.55,
  dashSpeedBoost: 240,
  dashDuration: 0.28,
  dashCost: 34,
  staminaRegen: 22,
  maxLives: 3,
  invulnDuration: 1.45,
});
