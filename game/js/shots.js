// shots.js — deterministic demo gardens for screenshots.
// ?demo=plant | cover | harvest | festival loads a fixed state through
// the same code path a played game uses, so every screenshot is a real
// render of this game's own code. No demo parameter means a fresh Day 1.

'use strict';

function demoNameFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const name = params.get('demo');
    if (name === 'plant' || name === 'cover' || name === 'harvest' || name === 'festival') return name;
  } catch (e) {
    // No URL to read (file:// edge cases): fall through to a fresh game.
  }
  return null;
}

function loadInitialState() {
  const demo = demoNameFromUrl();
  if (demo) return demoState(demo);
  return newGameState();
}
