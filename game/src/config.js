// Gobble & Hide — tuning, autumn palette and stage definitions.
// Every number the game balances on lives here, so tuning a feel issue
// means editing this file and nothing else.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 620;
export const PX_PER_METER = 40;
export const ESCAPE_DISTANCE_M = 300;

export const PALETTE = {
  skyDawn: ['#ffd9a0', '#ffb26b', '#ff8f5e'],
  skyBarn: ['#e8b06a', '#c97e4a', '#8a4b2d'],
  skyKitchen: ['#ffe9c4', '#f7c98f', '#e07840'],
  grass: '#7fae4e',
  grassDark: '#5d8a38',
  dirt: '#a4713f',
  dirtDark: '#7d5230',
  wood: '#8a5a2e',
  woodDark: '#6b4423',
  hay: '#e9c46a',
  hayDark: '#c9a227',
  turkeyBody: '#8b5a2b',
  turkeyBelly: '#c98d4b',
  turkeyHead: '#d97b4f',
  wattle: '#d62828',
  featherRed: '#c0392b',
  featherOrange: '#e67e22',
  featherGold: '#f1c40f',
  featherGreen: '#27ae60',
  featherBrown: '#7e5109',
  farmerShirt: '#4a7fb5',
  farmerOveralls: '#33506e',
  farmerHat: '#e9c46a',
  farmerSkin: '#f2c29b',
  ovenRed: '#b03024',
  ovenDark: '#5e1a12',
  flame: '#ff9f1c',
  flameCore: '#ffe66d',
  knifeSteel: '#dfe6ee',
  knifeHandle: '#3b2f2f',
  hudPanel: 'rgba(43, 24, 8, 0.72)',
  hudText: '#fff3d6',
  hudAccent: '#ffb703',
  banner: '#ffe66d',
};

// One stage = one leg of the escape. Distance thresholds in meters.
export const STAGES = [
  {
    id: 1,
    name: 'FARMYARD',
    subtitle: 'Dawn breaks — slip past the farmer',
    startM: 0,
    endM: 100,
    sky: 'dawn',
    knifeInterval: 3.0,
    knifeSpeed: 232,
    farmerSpeed: 132,
    coneRange: 330,
    coneHalfAngle: 0.55,
    hideoutsEveryM: 26,
    pickupsEveryM: 14,
    oven: false,
  },
  {
    id: 2,
    name: 'BARN',
    subtitle: 'Dark rafters, sharper knives',
    startM: 100,
    endM: 200,
    sky: 'barn',
    knifeInterval: 1.8,
    knifeSpeed: 330,
    farmerSpeed: 185,
    coneRange: 380,
    coneHalfAngle: 0.62,
    hideoutsEveryM: 30,
    pickupsEveryM: 16,
    oven: false,
  },
  {
    id: 3,
    name: 'KITCHEN',
    subtitle: 'The oven is lit. Run for the back door!',
    startM: 200,
    endM: 300,
    sky: 'kitchen',
    knifeInterval: 1.5,
    knifeSpeed: 390,
    farmerSpeed: 215,
    coneRange: 430,
    coneHalfAngle: 0.7,
    hideoutsEveryM: 34,
    pickupsEveryM: 18,
    oven: true,
  },
];

export const TURKEY = {
  width: 64,
  height: 58,
  runSpeed: 330,
  airSpeed: 300,
  jumpVel: -640,
  gravity: 1750,
  dashSpeed: 720,
  dashTime: 0.22,
  dashCooldown: 1.1,
  invulnTime: 1.5,
};

export const FARMER = {
  width: 62,
  height: 96,
  patrolSpeed: 95,
  chaseSpeedMul: 1.35,
  searchSpeed: 130,
  suspiciousTime: 0.7,
  loseSightTime: 2.0,
  catchRadius: 46,
};

export const SCORE = {
  corn: 10,
  pumpkin: 25,
  feather: 50,
  meter: 1,
  stageClear: 150,
};

export function stageForDistance(m) {
  if (m >= STAGES[2].startM) return STAGES[2];
  if (m >= STAGES[1].startM) return STAGES[1];
  return STAGES[0];
}
