'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, 'v4.html'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, 'v4.css'), 'utf8');

function expect(source, token, label = token) {
  assert.ok(source.includes(token), `missing ${label}`);
}

test('v4 keeps the classic-derived 2048 palette and board geometry', () => {
  ['#faf8ef', '#776e65', '#bbada0', '#eee4da', '#f2b179', '#edc22e'].forEach((color) => expect(css, color));
  expect(css, 'width:500px');
  expect(css, 'gap:15px');
  expect(css, 'padding:15px');
});

test('v4 preserves the full ABYSS runtime contract', () => {
  [
    'id="startScreen"', 'id="combatScreen"', 'id="choiceScreen"', 'id="resultScreen"',
    'id="floorLabel"', 'id="insightLabel"', 'id="enemyCard"', 'id="enemyType"', 'id="enemyName"',
    'id="hpText"', 'id="hpBar"', 'id="movesText"', 'id="objectiveHp"', 'id="objectiveMoves"', 'id="paceLabel"',
    'id="ruleBanner"', 'id="combatCoach"', 'id="damageFloat"', 'id="board"', 'id="potionRow"',
    'id="relicShelfBtn"', 'id="relicCount"', 'id="buildStrip"', 'id="eventActions"', 'id="choiceCards"',
    'id="choiceSkipBtn"', 'id="bestFloor"', 'id="clearCount"', 'id="restartBtn"', 'id="shareRunBtn"',
    'id="toast"', 'id="relicDialog"', 'id="relicList"'
  ].forEach((token) => expect(html, token));
});

test('v4 uses the same tested game engine and progression rules', () => {
  expect(html, 'src="./engine.js"');
  expect(html, 'src="./rules.js"');
  expect(html, 'src="./game.js"');
});

test('v4 is recognizably classic before cosmic-horror accents', () => {
  expect(css, 'border-radius:3px');
  expect(css, '.cell[data-value="2048"]');
  expect(css, '.combat-counters');
  expect(css, '.choice-card.eldritch');
});
