'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, 'classic.html'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, 'classic.css'), 'utf8');
const js = fs.readFileSync(path.join(__dirname, 'classic.js'), 'utf8');

function expectText(source, value, label = value) {
  assert.ok(source.includes(value), `missing ${label}`);
}

test('classic baseline loads its own presentation and runtime', () => {
  expectText(html, 'href="./classic.css"');
  expectText(html, 'src="./classic.js"');
});

test('classic baseline exposes canonical score, best and restart controls', () => {
  ['id="score"', 'id="best"', 'id="newGameBtn"', 'id="retryBtn"', 'id="keepPlayingBtn"']
    .forEach((token) => expectText(html, token));
});

test('classic baseline keeps the 4x4 board and recognizable neutral palette', () => {
  const cellCount = (html.match(/class="grid-cell"/g) || []).length;
  assert.equal(cellCount, 16);
  ['#faf8ef', '#bbada0', '#eee4da', '#edc22e'].forEach((color) => expectText(css, color));
});

test('classic baseline handles score, best persistence, win and swipe/keyboard input', () => {
  ['classic2048-best', 'gained += merged.value', 'merged.value === 2048', 'previousPosition', 'requestAnimationFrame', "pointerdown", 'ArrowLeft', "showMessage('won')"]
    .forEach((token) => expectText(js, token));
});
