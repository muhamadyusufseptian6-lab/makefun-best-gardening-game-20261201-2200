// garden.js — the rules of Emberleaf Hollow: planting, watering,
// harvesting, buying seed, and the day that ends cleanly.
// Every function takes the state, changes it, and appends one log line.

'use strict';

// Keep the log short: the newest lines stay, the oldest scroll off.
function pushLog(state, line) {
  state.log.push(line);
  while (state.log.length > 6) state.log.shift();
}

// Bed helpers -------------------------------------------------------------
function bedIsEmpty(bed) {
  return bed.cropId === null;
}

function bedIsRipe(bed) {
  if (bed.cropId === null || bed.wilted) return false;
  return stageOf(bed.cropId, bed.growthDays) === 3;
}

function bedStage(bed) {
  if (bed.cropId === null) return -1;
  if (bed.wilted) return -1;
  return stageOf(bed.cropId, bed.growthDays);
}

// Planting ----------------------------------------------------------------
function canPlant(state, bedIndex) {
  if (state.over) return false;
  const tool = state.selectedTool;
  if (tool.indexOf('seed:') !== 0) return false;
  const cropId = tool.slice(5);
  if (!CROPS[cropId]) return false;
  if (state.seeds[cropId] <= 0) return false;
  const bed = state.beds[bedIndex];
  if (!bed || !bedIsEmpty(bed)) return false;
  return true;
}

function plantSeed(state, bedIndex) {
  if (!canPlant(state, bedIndex)) return false;
  const cropId = state.selectedTool.slice(5);
  const bed = state.beds[bedIndex];
  fillBed(bed, cropId, 0, Math.max(bed.moisture, 55), 0);
  state.seeds[cropId] -= 1;
  state.plantedCount += 1;
  pushLog(state, 'Mira plants ' + CROPS[cropId].name + ' in bed ' + (bedIndex + 1) + '.');
  return true;
}

// Watering ----------------------------------------------------------------
function canWater(state, bedIndex) {
  if (state.over) return false;
  if (state.selectedTool !== 'can') return false;
  if (state.tank < WATER_PER_BED) return false;
  const bed = state.beds[bedIndex];
  if (!bed || bedIsEmpty(bed)) return false;
  return true;
}

function waterBed(state, bedIndex) {
  if (!canWater(state, bedIndex)) return false;
  const bed = state.beds[bedIndex];
  state.tank -= WATER_PER_BED;
  bed.moisture = Math.min(100, bed.moisture + MOISTURE_PER_WATER);
  state.wateredCount += 1;
  pushLog(
    state,
    'Mira waters bed ' + (bedIndex + 1) + ' (' + CROPS[bed.cropId].name + '). Soil ' + bed.moisture + '% damp.'
  );
  return true;
}

// Refill the can at the well. Free, but the tank only holds so much.
function refillCan(state) {
  if (state.over) return false;
  if (state.tank >= TANK_MAX) return false;
  state.tank = TANK_MAX;
  pushLog(state, 'Mira refills the can at the stone well. Tank full: ' + TANK_MAX + '/' + TANK_MAX + '.');
  return true;
}

// Harvesting ---------------------------------------------------------------
function canHarvest(state, bedIndex) {
  if (state.over) return false;
  if (state.selectedTool !== 'basket') return false;
  const bed = state.beds[bedIndex];
  if (!bed) return false;
  return bedIsRipe(bed);
}

function harvestBed(state, bedIndex) {
  if (!canHarvest(state, bedIndex)) return false;
  const bed = state.beds[bedIndex];
  const cropId = bed.cropId;
  const price = sellPriceOf(cropId, state.day);
  state.harvest[cropId] += 1;
  state.harvestedCount += 1;
  state.gold += price;
  state.soldGold += price;
  const name = CROPS[cropId].name;
  state.beds[bedIndex] = emptyBed();
  pushLog(state, 'Mira harvests ' + name + ' from bed ' + (bedIndex + 1) + '. Sold at once: +' + price + 'g!');
  return true;
}

// Clearing a withered bed so it can be planted again.
function clearBed(state, bedIndex) {
  if (state.over) return false;
  const bed = state.beds[bedIndex];
  if (!bed || !bed.wilted) return false;
  state.beds[bedIndex] = emptyBed();
  pushLog(state, 'Mira clears the withered plant from bed ' + (bedIndex + 1) + '.');
  return true;
}

// The seed shop ------------------------------------------------------------
function canBuySeed(state, cropId) {
  if (state.over) return false;
  if (!CROPS[cropId]) return false;
  return state.gold >= CROPS[cropId].seedPrice;
}

function buySeed(state, cropId) {
  if (!canBuySeed(state, cropId)) return false;
  state.gold -= CROPS[cropId].seedPrice;
  state.seeds[cropId] += 1;
  pushLog(state, 'Mira buys 1 ' + CROPS[cropId].name + ' seed for ' + CROPS[cropId].seedPrice + 'g.');
  return true;
}

// The day ends --------------------------------------------------------------
function endDay(state) {
  if (state.over) return false;
  const season = seasonOfDay(state.day);
  let grew = 0;
  let stalled = 0;
  let wiltedNow = 0;
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    if (bed.cropId === null) {
      bed.moisture = Math.max(0, bed.moisture - 10);
      continue;
    }
    if (bed.wilted) continue;
    const wasRipe = bedIsRipe(bed);
    if (wasRipe) {
      bed.ripeDays += 1;
      if (bed.ripeDays >= RIPE_DAYS_BEFORE_WILT) {
        bed.wilted = true;
        wiltedNow += 1;
      }
    } else if (bed.moisture >= MOISTURE_NEEDED_TO_GROW) {
      bed.growthDays += 1;
      grew += 1;
    } else {
      stalled += 1;
    }
    // Soil dries overnight, whatever happened: water carries, but it fades.
    bed.moisture = Math.max(0, bed.moisture - MOISTURE_DECAY_PER_DAY);
  }
  state.day += 1;
  const parts = ['Day ' + state.day + ' dawns in ' + seasonOfDay(state.day).name + '.'];
  if (grew > 0) parts.push(grew + ' crop' + (grew === 1 ? '' : 's') + ' grew.');
  if (stalled > 0) parts.push(stalled + ' stalled — dry soil!');
  if (wiltedNow > 0) parts.push(wiltedNow + ' ripe crop' + (wiltedNow === 1 ? '' : 's') + ' withered. Pick ripe crops fast!');
  pushLog(state, parts.join(' '));
  if (state.day > FESTIVAL_DAY) {
    finishFestival(state);
  }
  return true;
}

// The festival verdict, the morning after Day 14.
function finishFestival(state) {
  state.over = true;
  state.won = state.gold >= FESTIVAL_GOAL_GOLD;
  if (state.won) {
    pushLog(
      state,
      '🎪 Festival Day! Mira earned ' + state.gold + 'g — the stall overflows and Emberleaf Hollow cheers!'
    );
  } else {
    pushLog(
      state,
      '🎪 Festival Day. Mira earned ' + state.gold + 'g of ' + FESTIVAL_GOAL_GOLD + 'g — the stall stays half empty.'
    );
  }
}

// What the player did with one click on a bed, by the tool in hand.
function clickBed(state, bedIndex) {
  if (state.over) return false;
  const bed = state.beds[bedIndex];
  if (!bed) return false;
  if (bed.wilted) return clearBed(state, bedIndex);
  const tool = state.selectedTool;
  if (tool === 'can') return waterBed(state, bedIndex);
  if (tool === 'basket') return harvestBed(state, bedIndex);
  if (tool.indexOf('seed:') === 0) return plantSeed(state, bedIndex);
  return false;
}

// Totals for the HUD and the festival panel.
function harvestTotal(state) {
  let n = 0;
  for (const id of CROP_ORDER) n += state.harvest[id];
  return n;
}

function seedTotal(state) {
  let n = 0;
  for (const id of CROP_ORDER) n += state.seeds[id];
  return n;
}

function ripeCount(state) {
  let n = 0;
  for (const bed of state.beds) if (bedIsRipe(bed)) n += 1;
  return n;
}
