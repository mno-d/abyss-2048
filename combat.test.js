'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'combat.html'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'combat.css'),'utf8');
const js=fs.readFileSync(path.join(__dirname,'combat.js'),'utf8');

test('combat baseline keeps classic board geometry and palette',()=>{
  ['#bbada0','#eee4da','#f2b179','#edc22e'].forEach(c=>assert.ok(css.includes(c)));
  assert.ok(css.includes('width:500px')); assert.ok(css.includes('106.25px')); assert.ok(html.includes('src="./engine.js"'));
});
test('combat baseline exposes only core combat counters',()=>{
  ['id="hp"','id="hpFill"','id="moves"','id="restart"','id="tiles"','id="damage"','id="enemySprite"'].forEach(t=>assert.ok(html.includes(t)));
  ['INSIGHT','RELIC','POTION','FLOOR'].forEach(t=>assert.ok(!html.includes(t)));
});
test('enemy feedback stays outside the classic 2048 board',()=>{
  assert.ok(html.indexOf('id="enemySprite"') < html.indexOf('class="game-container"'));
  assert.ok(js.includes("els.enemy.classList.add('hit')"));
  assert.ok(js.includes("els.enemy.classList.add('dead')"));
  assert.ok(html.includes('./assets/enemies/drowned-thrall.png'));
  assert.ok(css.includes('image-rendering:pixelated'));
});
test('combat damage is exactly sum of generated merge values',()=>{
  assert.ok(js.includes('result.merges.reduce((sum, merge) => sum + merge.value, 0)'));
  assert.ok(js.includes('if (!result.changed) return')); assert.ok(js.includes('state.moves -= 1'));
});
test('combat ends on hp, moves, or no legal board move',()=>{
  assert.ok(js.includes("finish('Enemy defeated!', true)"));
  assert.ok(js.includes("finish('Out of moves!', false)"));
  assert.ok(js.includes("finish('No more moves!', false)"));
});
