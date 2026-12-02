// render.js — every pixel Mira sees: HUD numbers, the 14-day season
// calendar, the beds, the seed and harvest inventories, the log, and the
// overlays. Reads the state, never changes it.

'use strict';

function el(id) {
  return document.getElementById(id);
}

// --- HUD ------------------------------------------------------------------
function renderHud(state) {
  const season = seasonOfDay(Math.min(state.day, FESTIVAL_DAY));
  el('stat-day').textContent = '📅 Day ' + Math.min(state.day, FESTIVAL_DAY) + ' / ' + TOTAL_DAYS;
  el('stat-season').textContent = season.icon + ' ' + season.name;
  el('stat-gold').textContent = '🪙 ' + state.gold + ' gold';
  el('stat-water').textContent = '💧 Can ' + state.tank + ' / ' + TANK_MAX;
  const left = FESTIVAL_DAY - state.day;
  el('stat-festival').textContent = state.over
    ? '🎪 Festival Day!'
    : left <= 0
      ? '🎪 Festival Day!'
      : '🎪 Festival in ' + left + ' day' + (left === 1 ? '' : 's');
  el('goal-line').textContent =
    'Goal: ' + FESTIVAL_GOAL_GOLD + 'g by Day ' + FESTIVAL_DAY + ' — ' + Math.max(0, FESTIVAL_GOAL_GOLD - state.gold) + 'g to go';
}

// --- Season calendar --------------------------------------------------------
// Fourteen cells, one per day: Sunleaf gold, Emberfall ember-red, the
// current day ringed, past days ticked, Day 14 marked with the festival.
function renderCalendar(state) {
  const cal = el('calendar');
  cal.innerHTML = '';
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const cell = document.createElement('div');
    const season = seasonOfDay(d);
    cell.className = 'cal-day cal-' + season.id;
    if (d < state.day) cell.classList.add('cal-past');
    if (d === state.day && !state.over) cell.classList.add('cal-today');
    if (d === FESTIVAL_DAY) cell.classList.add('cal-festival');
    const label = document.createElement('span');
    label.className = 'cal-num';
    label.textContent = d;
    cell.appendChild(label);
    const mark = document.createElement('span');
    mark.className = 'cal-mark';
    mark.textContent = d === FESTIVAL_DAY ? '🎪' : d < state.day ? '✓' : d === state.day ? '▶' : '·';
    cell.appendChild(mark);
    cal.appendChild(cell);
  }
  const legend = document.createElement('div');
  legend.className = 'cal-legend';
  legend.textContent = '☀️ Sunleaf Days 1–7 · 🍂 Emberfall Days 8–14 · 🎪 Harvest Festival Day 14';
  cal.appendChild(legend);
}

// --- Tools: Mira and the watering can in her hand ---------------------------
function renderTools(state) {
  const canBtn = el('tool-can');
  const basketBtn = el('tool-basket');
  canBtn.classList.toggle('tool-active', state.selectedTool === 'can');
  basketBtn.classList.toggle('tool-active', state.selectedTool === 'basket');
  canBtn.textContent = '💧 Watering Can (' + state.tank + '/' + TANK_MAX + ') [W]';
  basketBtn.textContent = '🧺 Harvest Basket [H]';
  el('mira-hand').textContent =
    state.selectedTool === 'can'
      ? '🧑‍🌾 Mira holds her watering can — click a bed to water it.'
      : state.selectedTool === 'basket'
        ? '🧑‍🌾 Mira holds her harvest basket — click a ripe crop to pick it.'
        : '🧑‍🌾 Mira holds a seed pouch — click an empty bed to plant.';
  el('well-btn').disabled = state.over || state.tank >= TANK_MAX;
  el('well-btn').textContent = '⛲ Refill can at the well (free)';
}

// --- Seed inventory ---------------------------------------------------------
function renderSeeds(state) {
  const wrap = el('seed-list');
  wrap.innerHTML = '';
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const row = document.createElement('div');
    row.className = 'seed-row';
    if (state.selectedTool === 'seed:' + id) row.classList.add('seed-selected');
    const pick = document.createElement('button');
    pick.className = 'seed-pick';
    pick.textContent = crop.stageEmoji[3] + ' ' + crop.name + ' ×' + state.seeds[id];
    pick.title = 'Select ' + crop.name + ' seed, then click an empty bed';
    pick.disabled = state.over;
    pick.addEventListener('click', function () {
      state.selectedTool = 'seed:' + id;
      renderAll(state);
    });
    row.appendChild(pick);
    const info = document.createElement('span');
    info.className = 'seed-info';
    info.textContent = cropPitch(id, state.day) + ' · seed ' + crop.seedPrice + 'g';
    row.appendChild(info);
    const buy = document.createElement('button');
    buy.className = 'seed-buy';
    buy.textContent = 'Buy +' + '1';
    buy.disabled = !canBuySeed(state, id);
    buy.addEventListener('click', function () {
      buySeed(state, id);
      renderAll(state);
    });
    row.appendChild(buy);
    wrap.appendChild(row);
  }
  el('seed-total').textContent = 'Seeds in pouch: ' + seedTotal(state);
}

// --- Harvest inventory -------------------------------------------------------
function renderHarvest(state) {
  const wrap = el('harvest-list');
  wrap.innerHTML = '';
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const row = document.createElement('div');
    row.className = 'harvest-row';
    const name = document.createElement('span');
    name.textContent = crop.stageEmoji[3] + ' ' + crop.name;
    row.appendChild(name);
    const count = document.createElement('span');
    count.className = 'harvest-count';
    count.textContent = '×' + state.harvest[id];
    row.appendChild(count);
    const value = document.createElement('span');
    value.className = 'harvest-value';
    value.textContent = state.harvest[id] + ' × ' + sellPriceOf(id, state.day) + 'g = ' + state.harvest[id] * sellPriceOf(id, state.day) + 'g';
    row.appendChild(value);
    wrap.appendChild(row);
  }
  el('harvest-total').textContent =
    'Harvested: ' + harvestTotal(state) + ' crops · ' + state.soldGold + 'g earned at market';
}

// --- The beds -----------------------------------------------------------------
function bedHint(state, bed, index) {
  if (bed.wilted) return 'Withered! Click to clear bed ' + (index + 1) + '.';
  if (bed.cropId === null) {
    if (state.selectedTool.indexOf('seed:') === 0) {
      const id = state.selectedTool.slice(5);
      return 'Empty bed — click to plant ' + CROPS[id].name + '.';
    }
    return 'Empty bed. Pick a seed, then click here.';
  }
  const crop = CROPS[bed.cropId];
  const stage = bedStage(bed);
  if (stage === 3) return crop.name + ' is RIPE! Basket it now — worth ' + sellPriceOf(bed.cropId, state.day) + 'g.';
  return (
    crop.name +
    ' · ' +
    crop.stageName[stage] +
    ' · ripe in ' +
    daysLeftOf(bed.cropId, bed.growthDays) +
    ' day' +
    (daysLeftOf(bed.cropId, bed.growthDays) === 1 ? '' : 's') +
    ' · soil ' +
    bed.moisture +
    '%'
  );
}

function renderBeds(state) {
  const grid = el('bed-grid');
  grid.innerHTML = '';
  state.beds.forEach(function (bed, i) {
    const cell = document.createElement('div');
    cell.className = 'bed';
    cell.id = 'bed-' + i;
    if (bed.cropId === null) cell.classList.add('bed-empty');
    if (bed.wilted) cell.classList.add('bed-wilted');
    if (bedIsRipe(bed)) cell.classList.add('bed-ripe');
    if (bed.cropId !== null && !bed.wilted && bed.moisture < MOISTURE_NEEDED_TO_GROW) {
      cell.classList.add('bed-thirsty');
    }
    const num = document.createElement('div');
    num.className = 'bed-num';
    num.textContent = 'Bed ' + (i + 1);
    cell.appendChild(num);
    const plant = document.createElement('div');
    plant.className = 'bed-plant';
    if (bed.wilted) {
      plant.textContent = '🥀';
    } else if (bed.cropId === null) {
      plant.textContent = '🟫';
    } else {
      plant.textContent = CROPS[bed.cropId].stageEmoji[bedStage(bed)];
    }
    cell.appendChild(plant);
    const name = document.createElement('div');
    name.className = 'bed-name';
    if (bed.wilted) {
      name.textContent = 'Withered';
    } else if (bed.cropId === null) {
      name.textContent = 'Empty soil';
    } else {
      const crop = CROPS[bed.cropId];
      name.textContent =
        crop.name + ' · ' + crop.stageName[bedStage(bed)] + (bedIsRipe(bed) ? ' — READY!' : '');
    }
    cell.appendChild(name);
    const bars = document.createElement('div');
    bars.className = 'bed-bars';
    if (bed.cropId !== null && !bed.wilted) {
      const growth = document.createElement('div');
      growth.className = 'bar-row';
      growth.innerHTML =
        '<span class="bar-label">Growth</span><span class="bar"><span class="bar-fill growth-fill" style="width:' +
        Math.round((bed.growthDays / CROPS[bed.cropId].daysToGrow) * 100) +
        '%"></span></span><span class="bar-num">' +
        Math.round((bed.growthDays / CROPS[bed.cropId].daysToGrow) * 100) +
        '%</span>';
      bars.appendChild(growth);
    }
    const moist = document.createElement('div');
    moist.className = 'bar-row';
    moist.innerHTML =
      '<span class="bar-label">Soil</span><span class="bar"><span class="bar-fill soil-fill" style="width:' +
      bed.moisture +
      '%"></span></span><span class="bar-num">' +
      bed.moisture +
      '%</span>';
    bars.appendChild(moist);
    cell.appendChild(bars);
    cell.title = bedHint(state, bed, i);
    cell.addEventListener('click', function () {
      clickBed(state, i);
      renderAll(state);
    });
    grid.appendChild(cell);
  });
}

// --- Log, goal panel, overlays -----------------------------------------------
function renderLog(state) {
  const box = el('log');
  box.innerHTML = '';
  state.log.forEach(function (line) {
    const p = document.createElement('p');
    p.textContent = line;
    box.appendChild(p);
  });
}

function renderGoal(state) {
  el('goal-season').textContent =
    '🌱 Sunpetal pays 9g in Sunleaf (Days 1–7) · 🍠 Emberroot pays 33g in Emberfall (Days 8–14). Plant now for the season that rewards it!';
  el('goal-stats').textContent =
    'Planted: ' + state.plantedCount + ' · Watered: ' + state.wateredCount + ' · Harvested: ' + state.harvestedCount +
    ' · Ripe now: ' + ripeCount(state);
  el('end-day-btn').disabled = state.over;
  el('end-day-btn').textContent = state.over ? 'Festival Day — done!' : '⏭ End Day ' + state.day + ' [Space]';
}

function renderEndOverlay(state) {
  const overlay = el('end-overlay');
  if (!state.over) {
    overlay.classList.add('hidden');
    return;
  }
  overlay.classList.remove('hidden');
  el('end-title').textContent = state.won ? '🎪 Festival Triumph!' : '🎪 The Stall Stays Half Empty';
  el('end-text').textContent = state.won
    ? 'Mira earned ' + state.gold + ' gold — ' + FESTIVAL_GOAL_GOLD + ' was the goal. The Emberleaf stall overflows with sunpetals and emberroots, and the whole hollow cheers her name.'
    : 'Mira earned ' + state.gold + ' gold of the ' + FESTIVAL_GOAL_GOLD + ' the festival needed. Plant earlier, water every day, and save Emberroot for Emberfall — then try again.';
  el('end-stats').textContent =
    'Harvested ' + state.harvestedCount + ' crops · ' + state.soldGold + 'g earned at market · ' + state.wateredCount + ' waterings';
}

// --- One render to rule them all ----------------------------------------------
function renderAll(state) {
  renderHud(state);
  renderCalendar(state);
  renderTools(state);
  renderSeeds(state);
  renderHarvest(state);
  renderBeds(state);
  renderLog(state);
  renderGoal(state);
  renderEndOverlay(state);
}
