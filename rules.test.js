'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { tileDamageMultiplier, tileUpgradePool, insightGain } = require('./rules.js');

test('tile upgrade damage scales by +25% per level', () => {
  assert.equal(tileDamageMultiplier(0), 1);
  assert.equal(tileDamageMultiplier(1), 1.25);
  assert.equal(tileDamageMultiplier(2), 1.5);
  assert.equal(tileDamageMultiplier(3), 1.75);
});

test('invalid tile upgrade levels are treated as zero', () => {
  assert.equal(tileDamageMultiplier(-3), 1);
  assert.equal(tileDamageMultiplier(Number.NaN), 1);
});

test('tile upgrade pools are zone weighted', () => {
  assert.deepEqual(tileUpgradePool(1), [4, 8, 16, 32]);
  assert.deepEqual(tileUpgradePool(2), [8, 16, 32, 64]);
  assert.deepEqual(tileUpgradePool(3), [16, 32, 64, 128]);
});

test('normal enemy insight rewards unused moves', () => {
  assert.equal(insightGain({ unusedMoves: 0 }), 1);
  assert.equal(insightGain({ unusedMoves: 3 }), 4);
});

test('elite and route bonuses stack correctly', () => {
  assert.equal(insightGain({ elite: true, unusedMoves: 2, routeBonus: 1 }), 5);
});

test('Drowned Bell only adds insight when at least two moves remain', () => {
  assert.equal(insightGain({ unusedMoves: 1, drownedBell: true }), 2);
  assert.equal(insightGain({ unusedMoves: 2, drownedBell: true }), 4);
});
