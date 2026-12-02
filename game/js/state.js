// state.js — the whole game state in one plain object, plus the fresh
// start and the deterministic demo gardens the screenshots are taken from.
// Nothing here touches the DOM; render.js reads this object, garden.js
// changes it.

'use strict';

const BED_COUNT = 12;
const TANK_MAX = 10; // watering-can fills before a refill at the well
const WATER_PER_BED = 1; // one can-unit per watering
const MOISTURE_PER_WATER = 45; // moisture points one watering adds
const MOISTURE_DECAY_PER_DAY = 25; // moisture points a bed loses overnight
const MOISTURE_NEEDED_TO_GROW = 30; // below this a crop stalls for the day
const RIPE_DAYS_BEFORE_WILT = 2; // ripe crops left this long wither
const STARTING_GOLD = 30;
const WELL_REFILL_COST = 0; // the well is free; the limit is the tank size

// One bed: either empty soil or one crop growing in it.
function emptyBed() {
  return {
    cropId: null,
    growthDays: 0, // whole watered days banked toward ripe
    moisture: 55, // fresh beds start damp
    ripeDays: 0, // days a ripe crop has sat unharvested
    wilted: false,
  };
}

// A brand-new run: Day 1 of Sunleaf, a damp garden, a small seed pouch.
function newGameState() {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i++) beds.push(emptyBed());
  return {
    day: 1,
    gold: STARTING_GOLD,
    tank: TANK_MAX,
    beds: beds,
    seeds: { sunpetal: 4, moonbean: 2, frostmelon: 1, emberroot: 1 },
    harvest: { sunpetal: 0, moonbean: 0, frostmelon: 0, emberroot: 0 },
    soldGold: 0, // gold earned from selling harvests
    harvestedCount: 0,
    plantedCount: 0,
    wateredCount: 0,
    selectedTool: 'can', // 'can' | 'basket' | 'seed:<cropId>'
    log: ['Mira opens the gate of Emberleaf Hollow. Day 1 of 14.'],
    over: false,
    won: false,
  };
}

// Plant a crop into a bed object (used by garden.js and by demo states).
function fillBed(bed, cropId, growthDays, moisture, ripeDays) {
  bed.cropId = cropId;
  bed.growthDays = growthDays;
  bed.moisture = moisture;
  bed.ripeDays = ripeDays || 0;
  bed.wilted = false;
}

// --- Demo gardens -------------------------------------------------------
// Deterministic states for the screenshots. Each one is a real game state
// run through the same render path as a played game; the only difference
// is that it is loaded from a ?demo= name instead of from Day 1.

function demoState(name) {
  const s = newGameState();
  if (name === 'plant') {
    // Day 1, first plantings: seeds in the soil, can in hand.
    s.day = 1;
    s.gold = 22;
    s.tank = 9;
    fillBed(s.beds[0], 'sunpetal', 0, 80, 0);
    fillBed(s.beds[1], 'sunpetal', 0, 80, 0);
    fillBed(s.beds[2], 'moonbean', 0, 70, 0);
    fillBed(s.beds[3], 'emberroot', 0, 70, 0);
    s.seeds = { sunpetal: 2, moonbean: 1, frostmelon: 1, emberroot: 0 };
    s.plantedCount = 4;
    s.wateredCount = 1;
    s.selectedTool = 'seed:sunpetal';
    s.log = [
      'Mira opens the gate of Emberleaf Hollow. Day 1 of 14.',
      'Mira plants Sunpetal in bed 1.',
      'Mira plants Sunpetal in bed 2.',
      'Mira plants Moonbean in bed 3.',
    ];
    return s;
  }
  if (name === 'harvest') {
    // Day 9, Emberfall: ripe crops everywhere, a full harvest basket.
    s.day = 9;
    s.gold = 74;
    s.tank = 6;
    fillBed(s.beds[0], 'sunpetal', 2, 40, 0);
    fillBed(s.beds[1], 'moonbean', 3, 35, 1);
    fillBed(s.beds[2], 'frostmelon', 4, 30, 0);
    fillBed(s.beds[3], 'emberroot', 3, 65, 0);
    fillBed(s.beds[4], 'emberroot', 5, 20, 1);
    fillBed(s.beds[5], 'sunpetal', 2, 45, 0);
    fillBed(s.beds[6], 'moonbean', 2, 60, 0);
    fillBed(s.beds[7], 'frostmelon', 3, 55, 0);
    fillBed(s.beds[8], 'emberroot', 5, 25, 0);
    fillBed(s.beds[9], 'sunpetal', 1, 70, 0);
    fillBed(s.beds[10], 'moonbean', 3, 30, 0);
    fillBed(s.beds[11], 'frostmelon', 2, 60, 0);
    s.seeds = { sunpetal: 3, moonbean: 2, frostmelon: 0, emberroot: 1 };
    s.harvest = { sunpetal: 6, moonbean: 4, frostmelon: 2, emberroot: 3 };
    s.soldGold = 58;
    s.harvestedCount = 15;
    s.plantedCount = 18;
    s.wateredCount = 16;
    s.selectedTool = 'basket';
    s.log = [
      'Day 9: Emberfall begins. Emberroot pays 33g now!',
      'Mira harvests Emberroot from bed 5. +1 to the basket.',
      'Mira harvests Moonbean from bed 2. +1 to the basket.',
      '7 beds are ripe and ready to pick.',
    ];
    return s;
  }
  if (name === 'festival') {
    // Day 13: one day to the festival, 108 of 120 gold, last push.
    s.day = 13;
    s.gold = 108;
    s.tank = 8;
    fillBed(s.beds[0], 'emberroot', 5, 30, 0);
    fillBed(s.beds[1], 'emberroot', 5, 35, 1);
    fillBed(s.beds[2], 'frostmelon', 4, 25, 0);
    fillBed(s.beds[3], 'sunpetal', 2, 50, 0);
    fillBed(s.beds[4], 'moonbean', 3, 40, 0);
    fillBed(s.beds[5], 'emberroot', 4, 60, 0);
    fillBed(s.beds[6], 'sunpetal', 2, 45, 0);
    fillBed(s.beds[7], 'frostmelon', 3, 55, 0);
    fillBed(s.beds[8], 'moonbean', 2, 65, 0);
    fillBed(s.beds[9], 'emberroot', 5, 20, 0);
    fillBed(s.beds[10], 'sunpetal', 1, 75, 0);
    fillBed(s.beds[11], 'frostmelon', 4, 30, 1);
    s.seeds = { sunpetal: 1, moonbean: 0, frostmelon: 0, emberroot: 0 };
    s.harvest = { sunpetal: 9, moonbean: 7, frostmelon: 4, emberroot: 5 };
    s.soldGold = 96;
    s.harvestedCount = 25;
    s.plantedCount = 24;
    s.wateredCount = 22;
    s.selectedTool = 'basket';
    s.log = [
      'Day 13: one day left! The festival stall needs 120g.',
      'Mira is 12 gold short. Harvest everything ripe!',
      'Emberroot in bed 1 is ripe — worth 33g in Emberfall.',
      'The well is full. The can is ready.',
    ];
    return s;
  }
  // Default demo: 'cover' — Day 5, mid-action, every system on screen.
  s.day = 5;
  s.gold = 48;
  s.tank = 7;
  fillBed(s.beds[0], 'sunpetal', 2, 40, 0);
  fillBed(s.beds[1], 'sunpetal', 1, 75, 0);
  fillBed(s.beds[2], 'moonbean', 2, 60, 0);
  fillBed(s.beds[3], 'moonbean', 0, 85, 0);
  fillBed(s.beds[4], 'frostmelon', 3, 45, 0);
  fillBed(s.beds[5], 'frostmelon', 1, 70, 0);
  fillBed(s.beds[6], 'emberroot', 2, 65, 0);
  fillBed(s.beds[7], 'emberroot', 4, 30, 0);
  fillBed(s.beds[8], 'sunpetal', 0, 80, 0);
  fillBed(s.beds[9], 'moonbean', 3, 25, 0);
  fillBed(s.beds[10], 'frostmelon', 2, 55, 0);
  fillBed(s.beds[11], 'emberroot', 1, 90, 0);
  s.seeds = { sunpetal: 3, moonbean: 2, frostmelon: 1, emberroot: 2 };
  s.harvest = { sunpetal: 4, moonbean: 2, frostmelon: 1, emberroot: 0 };
  s.soldGold = 34;
  s.harvestedCount = 7;
  s.plantedCount = 11;
  s.wateredCount = 9;
  s.selectedTool = 'can';
  s.log = [
    'Day 5: Sunpetal in bed 1 is ripe! Pick it before it wilts.',
    'Mira waters bed 8. The soil drinks it up.',
    'Emberroot loves Emberfall — plant it now, cash in on Day 8+.',
    'Festival in 9 days. 72 gold still to earn.',
  ];
  return s;
}
