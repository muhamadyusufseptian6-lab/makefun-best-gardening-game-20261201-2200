// input.js — keyboard and buttons: the mouse does the gardening, the
// keyboard picks the tool. Keys: 1–4 seeds, W can, H basket, Space end
// day, ? help, R restart.

'use strict';

function bindInput(state) {
  el('tool-can').addEventListener('click', function () {
    state.selectedTool = 'can';
    renderAll(state);
  });
  el('tool-basket').addEventListener('click', function () {
    state.selectedTool = 'basket';
    renderAll(state);
  });
  el('well-btn').addEventListener('click', function () {
    refillCan(state);
    renderAll(state);
  });
  el('end-day-btn').addEventListener('click', function () {
    endDay(state);
    renderAll(state);
  });
  el('help-btn').addEventListener('click', function () {
    el('help-overlay').classList.remove('hidden');
  });
  el('help-close').addEventListener('click', function () {
    el('help-overlay').classList.add('hidden');
  });
  el('help-overlay').addEventListener('click', function (e) {
    if (e.target === el('help-overlay')) el('help-overlay').classList.add('hidden');
  });
  el('restart-btn').addEventListener('click', function () {
    const fresh = newGameState();
    copyStateInto(state, fresh);
    renderAll(state);
  });
  el('end-restart').addEventListener('click', function () {
    const fresh = newGameState();
    copyStateInto(state, fresh);
    renderAll(state);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === ' ') {
      e.preventDefault();
      endDay(state);
      renderAll(state);
      return;
    }
    if (e.key === 'w' || e.key === 'W') {
      state.selectedTool = 'can';
      renderAll(state);
      return;
    }
    if (e.key === 'h' || e.key === 'H') {
      state.selectedTool = 'basket';
      renderAll(state);
      return;
    }
    if (e.key === '?') {
      el('help-overlay').classList.toggle('hidden');
      return;
    }
    const seedIndex = ['1', '2', '3', '4'].indexOf(e.key);
    if (seedIndex >= 0) {
      state.selectedTool = 'seed:' + CROP_ORDER[seedIndex];
      renderAll(state);
    }
  });
}

// Replace every field of `target` with `source` so button handlers that
// closed over the original state object keep working after a restart.
function copyStateInto(target, source) {
  const keys = Object.keys(source);
  for (const k of keys) target[k] = source[k];
  for (const k of Object.keys(target)) {
    if (!(k in source)) delete target[k];
  }
}
