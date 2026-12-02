// crops.js — every crop Mira can grow in Emberleaf Hollow.
// One table drives the whole game: prices, schedules, stages and season
// bonuses all live here so a new crop is one row, not a code change.

'use strict';

// The four crops, in the order the seed panel shows them.
const CROPS = {
  sunpetal: {
    id: 'sunpetal',
    name: 'Sunpetal',
    blurb: 'Fast and sunny. Loves Sunleaf.',
    daysToGrow: 2,
    seedPrice: 2,
    sellPrice: 6,
    season: 'sunleaf', // pays +50% in this season
    // Emojis by growth stage: 0 seed, 1 sprout, 2 growing, 3 ripe.
    stageEmoji: ['🟤', '🌱', '🌿', '🌻'],
    stageName: ['Seed', 'Sprout', 'Leafing', 'Ripe'],
  },
  moonbean: {
    id: 'moonbean',
    name: 'Moonbean',
    blurb: 'Steady beans, three days to the pod.',
    daysToGrow: 3,
    seedPrice: 4,
    sellPrice: 10,
    season: null, // no season bonus: the reliable middle crop
    stageEmoji: ['🟤', '🌱', '🍃', '🫘'],
    stageName: ['Seed', 'Sprout', 'Vining', 'Ripe'],
  },
  frostmelon: {
    id: 'frostmelon',
    name: 'Frostmelon',
    blurb: 'Big and thirsty. Four days, big pay.',
    daysToGrow: 4,
    seedPrice: 6,
    sellPrice: 16,
    season: null,
    stageEmoji: ['🟤', '🌱', '🍈', '🍉'],
    stageName: ['Seed', 'Sprout', 'Swelling', 'Ripe'],
  },
  emberroot: {
    id: 'emberroot',
    name: 'Emberroot',
    blurb: 'Slow ember root. Worth a fortune in Emberfall.',
    daysToGrow: 5,
    seedPrice: 8,
    sellPrice: 22,
    season: 'emberfall', // pays +50% in this season
    stageEmoji: ['🟤', '🌱', '🥬', '🍠'],
    stageName: ['Seed', 'Sprout', 'Rooting', 'Ripe'],
  },
};

const CROP_ORDER = ['sunpetal', 'moonbean', 'frostmelon', 'emberroot'];

// The two seasons of the 14-day run.
const SEASONS = {
  sunleaf: { id: 'sunleaf', name: 'Sunleaf', icon: '☀️', days: [1, 2, 3, 4, 5, 6, 7] },
  emberfall: { id: 'emberfall', name: 'Emberfall', icon: '🍂', days: [8, 9, 10, 11, 12, 13, 14] },
};

const TOTAL_DAYS = 14;
const FESTIVAL_DAY = 14;
const FESTIVAL_GOAL_GOLD = 120;
const SEASON_BONUS_NUM = 3; // +50% means sell price * 3 / 2
const SEASON_BONUS_DEN = 2;

// Which season a day belongs to.
function seasonOfDay(day) {
  return day <= 7 ? SEASONS.sunleaf : SEASONS.emberfall;
}

// What one harvested crop sells for on a given day.
function sellPriceOf(cropId, day) {
  const crop = CROPS[cropId];
  if (!crop) return 0;
  if (crop.season && seasonOfDay(day).id === crop.season) {
    return Math.floor((crop.sellPrice * SEASON_BONUS_NUM) / SEASON_BONUS_DEN);
  }
  return crop.sellPrice;
}

// Growth stage 0..3 from whole watered days banked against the schedule.
function stageOf(cropId, growthDays) {
  const crop = CROPS[cropId];
  if (!crop) return 0;
  if (growthDays >= crop.daysToGrow) return 3;
  if (growthDays === 0) return 0;
  if (growthDays >= Math.ceil((crop.daysToGrow * 2) / 3)) return 2;
  return 1;
}

// Whole days until this crop is ripe, from its banked growth days.
function daysLeftOf(cropId, growthDays) {
  const crop = CROPS[cropId];
  if (!crop) return 0;
  return Math.max(0, crop.daysToGrow - growthDays);
}

// A short line the seed panel shows under each crop.
function cropPitch(cropId, day) {
  const crop = CROPS[cropId];
  const price = sellPriceOf(cropId, day);
  const bonus = crop.season && seasonOfDay(day).id === crop.season ? ' ★ season bonus!' : '';
  return crop.daysToGrow + ' days · sells ' + price + 'g' + bonus;
}
