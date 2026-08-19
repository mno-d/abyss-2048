'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, 'styles.css'), 'utf8');
const gameJs = fs.readFileSync(path.join(__dirname, 'game.js'), 'utf8');

function indexOfOrFail(text) {
  const index = html.indexOf(text);
  assert.notEqual(index, -1, `missing required markup: ${text}`);
  return index;
}

test('page links the stylesheet, manifest, icon, and all runtime scripts', () => {
  indexOfOrFail('href="./styles.css"');
  indexOfOrFail('href="./manifest.webmanifest"');
  indexOfOrFail('href="./icon.svg"');
  indexOfOrFail('src="./engine.js"');
  indexOfOrFail('src="./rules.js"');
  indexOfOrFail('src="./game.js"');
});

test('runtime scripts load in dependency order', () => {
  const engine = indexOfOrFail('src="./engine.js"');
  const rules = indexOfOrFail('src="./rules.js"');
  const game = indexOfOrFail('src="./game.js"');
  assert.ok(engine < game, 'engine.js must load before game.js');
  assert.ok(rules < game, 'rules.js must load before game.js');
});

test('all game screens and primary controls exist', () => {
  [
    'id="startScreen"',
    'id="combatScreen"',
    'id="choiceScreen"',
    'id="resultScreen"',
    'id="board"',
    'id="runProgress"',
    'id="objectiveHp"',
    'id="objectiveMoves"',
    'id="paceLabel"',
    'id="combatCoach"',
    'id="buildStrip"',
    'id="choiceSkipBtn"',
    'id="startBtn"',
    'id="restartBtn"',
    'id="shareRunBtn"',
    'id="bestFloor"',
    'id="clearCount"',
    'id="choiceCards"',
    'id="eventActions"',
    'id="relicDialog"'
  ].forEach(indexOfOrFail);
});

test('mobile viewport disables accidental page zoom during board play', () => {
  indexOfOrFail('viewport-fit=cover');
  indexOfOrFail('user-scalable=no');
});

test('v3 mobile UX shell and motion hooks are present', () => {
  assert.match(html, /<body data-screen="start">/);
  ['.combat-screen', '.cell.spawned', '.route-preview', '.enemy-card[data-kind="boss"]', 'prefers-reduced-motion']
    .forEach((selector) => assert.ok(css.includes(selector), `missing UX selector: ${selector}`));
  ['document.body.dataset.screen', 'state.lastSpawned', 'dataset.kind', 'route-preview', 'AudioContext', 'PACE', 'abyss2048-best']
    .forEach((hook) => assert.ok(gameJs.includes(hook), `missing UX runtime hook: ${hook}`));
});
