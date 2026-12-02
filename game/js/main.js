// main.js — boot Mira's garden: load the starting state, bind the
// controls, paint the first frame.

'use strict';

const gameState = loadInitialState();
bindInput(gameState);
renderAll(gameState);
