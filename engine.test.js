'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { computeMove, canMove } = require('./engine.js');

function board(...rows) {
  assert.equal(rows.length, 4);
  rows.forEach((row) => assert.equal(row.length, 4));
  return rows.flat();
}

test('[2,2,2,2] left follows classic 2048 one-merge-per-tile rule', () => {
  const input = board([2,2,2,2], [0,0,0,0], [0,0,0,0], [0,0,0,0]);
  const result = computeMove('left', input);
  assert.deepEqual(result.next, board([4,4,0,0], [0,0,0,0], [0,0,0,0], [0,0,0,0]));
  assert.deepEqual(result.merges.map((m) => m.value), [4,4]);
  assert.equal(result.merges.reduce((sum, m) => sum + m.value, 0), 8);
  assert.equal(result.changed, true);
});

test('[2,2,4,4] left creates 4 and 8 for 12 base damage', () => {
  const input = board([2,2,4,4], [0,0,0,0], [0,0,0,0], [0,0,0,0]);
  const result = computeMove('left', input);
  assert.deepEqual(result.next, board([4,8,0,0], [0,0,0,0], [0,0,0,0], [0,0,0,0]));
  assert.deepEqual(result.merges.map((m) => m.value), [4,8]);
  assert.equal(result.merges.reduce((sum, m) => sum + m.value, 0), 12);
});

test('gaps collapse before merging', () => {
  const input = board([0,2,0,2], [0,0,0,0], [0,0,0,0], [0,0,0,0]);
  assert.deepEqual(computeMove('left', input).next, board([4,0,0,0], [0,0,0,0], [0,0,0,0], [0,0,0,0]));
});

test('right movement mirrors left movement correctly', () => {
  const input = board([2,2,2,2], [0,0,0,0], [0,0,0,0], [0,0,0,0]);
  const result = computeMove('right', input);
  assert.deepEqual(result.next, board([0,0,4,4], [0,0,0,0], [0,0,0,0], [0,0,0,0]));
  assert.deepEqual(result.merges.map((m) => m.value), [4,4]);
});

test('vertical merges work', () => {
  const input = board([2,0,0,0], [2,0,0,0], [0,0,0,0], [0,0,0,0]);
  const result = computeMove('up', input);
  assert.deepEqual(result.next, board([4,0,0,0], [0,0,0,0], [0,0,0,0], [0,0,0,0]));
  assert.deepEqual(result.merges.map((m) => m.value), [4]);
});

test('an invalid swipe reports changed=false', () => {
  const input = board([2,4,8,16], [0,0,0,0], [0,0,0,0], [0,0,0,0]);
  const result = computeMove('left', input);
  assert.deepEqual(result.next, input);
  assert.equal(result.changed, false);
  assert.deepEqual(result.merges, []);
});

test('a completely locked board has no legal move', () => {
  const input = board(
    [2,4,2,4],
    [4,2,4,2],
    [2,4,2,4],
    [4,2,4,2]
  );
  assert.equal(canMove(input), false);
});

test('a full board with an adjacent equal pair still has a legal move', () => {
  const input = board(
    [2,2,4,8],
    [16,32,64,128],
    [256,512,1024,2048],
    [4,8,16,32]
  );
  assert.equal(canMove(input), true);
});

test('sealed cells split a row into independent movement segments', () => {
  const input = board([2,2,-1,2], [0,0,0,0], [0,0,0,0], [0,0,0,0]);
  const result = computeMove('left', input);
  assert.deepEqual(result.next, board([4,0,-1,2], [0,0,0,0], [0,0,0,0], [0,0,0,0]));
  assert.deepEqual(result.merges, [{ value: 4, index: 0 }]);
});

test('tiles cannot cross a sealed cell', () => {
  const input = board([0,2,-1,2], [0,0,0,0], [0,0,0,0], [0,0,0,0]);
  assert.deepEqual(computeMove('left', input).next, board([2,0,-1,2], [0,0,0,0], [0,0,0,0], [0,0,0,0]));
});
