(() => {
  'use strict';

  const { CELL_COUNT, computeMove, canMove } = window.AbyssEngine;
  const MAX_HP = 24;
  const MAX_MOVES = 8;
  const els = {
    hp: document.querySelector('#hp'), hpFill: document.querySelector('#hpFill'), moves: document.querySelector('#moves'),
    tiles: document.querySelector('#tiles'), damage: document.querySelector('#damage'), enemy: document.querySelector('#enemySprite'),
    message: document.querySelector('#message'), messageText: document.querySelector('#messageText'),
    restart: document.querySelector('#restart'), retry: document.querySelector('#retry'),
    board: document.querySelector('.game-container')
  };
  const state = { board: [], hp: MAX_HP, moves: MAX_MOVES, over: false, merged: new Set(), spawned: -1 };

  function emptyIndices() {
    return state.board.map((v, i) => v === 0 ? i : -1).filter(i => i >= 0);
  }
  function spawn() {
    const empty = emptyIndices();
    if (!empty.length) return -1;
    const index = empty[Math.floor(Math.random() * empty.length)];
    state.board[index] = Math.random() < 0.9 ? 2 : 4;
    return index;
  }
  function setup() {
    state.board = Array(CELL_COUNT).fill(0);
    state.hp = MAX_HP; state.moves = MAX_MOVES; state.over = false;
    state.merged = new Set(); state.spawned = -1;
    spawn(); spawn();
    els.enemy.classList.remove('hit', 'dead');
    els.message.className = 'game-message';
    render();
  }
  function pos(index) { return `tile-position-${index % 4}-${Math.floor(index / 4)}`; }
  function tileClass(value) { return value <= 2048 ? `tile-${value}` : 'tile-super'; }
  function render() {
    els.tiles.innerHTML = '';
    state.board.forEach((value, index) => {
      if (!value) return;
      const tile = document.createElement('div');
      tile.className = `tile ${pos(index)}`;
      const inner = document.createElement('div');
      inner.className = `tile-inner ${tileClass(value)}`;
      if (state.merged.has(index)) inner.classList.add('tile-merged');
      if (state.spawned === index) inner.classList.add('tile-new');
      inner.textContent = value;
      tile.appendChild(inner); els.tiles.appendChild(tile);
    });
    els.hp.textContent = `${state.hp} / ${MAX_HP}`;
    els.hpFill.style.width = `${(state.hp / MAX_HP) * 100}%`;
    els.moves.textContent = `${state.moves} / ${MAX_MOVES}`;
    state.merged = new Set(); state.spawned = -1;
  }
  function flashDamage(value) {
    if (!value) return;
    els.damage.textContent = `-${value}`;
    els.damage.classList.remove('show');
    els.enemy.classList.remove('hit');
    void els.damage.offsetWidth;
    els.damage.classList.add('show');
    els.enemy.classList.add('hit');
    window.setTimeout(() => els.enemy.classList.remove('hit'), 220);
  }
  function finish(text, won) {
    state.over = true;
    if (won) els.enemy.classList.add('dead');
    els.messageText.textContent = text;
    els.message.className = `game-message show ${won ? 'won' : 'lost'}`;
  }
  function move(direction) {
    if (state.over) return;
    const result = computeMove(direction, state.board);
    if (!result.changed) return;
    state.board = result.next;
    state.moves -= 1;
    state.merged = new Set(result.merges.map(m => m.index));
    const damage = result.merges.reduce((sum, merge) => sum + merge.value, 0);
    state.hp = Math.max(0, state.hp - damage);
    if (state.hp <= 0) {
      render(); flashDamage(damage); finish('Enemy defeated!', true); return;
    }
    state.spawned = spawn();
    render(); flashDamage(damage);
    if (state.moves <= 0) finish('Out of moves!', false);
    else if (!canMove(state.board)) finish('No more moves!', false);
  }

  const keyMap = { ArrowLeft:'left',ArrowUp:'up',ArrowRight:'right',ArrowDown:'down',a:'left',w:'up',d:'right',s:'down',h:'left',k:'up',l:'right',j:'down' };
  document.addEventListener('keydown', event => {
    const dir = keyMap[event.key] || keyMap[event.key.toLowerCase?.()];
    if (!dir) return;
    event.preventDefault(); move(dir);
  });
  let pointer = null;
  els.board.addEventListener('pointerdown', event => { pointer = { x:event.clientX, y:event.clientY }; });
  els.board.addEventListener('pointerup', event => {
    if (!pointer) return;
    const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
    pointer = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  });
  els.board.addEventListener('pointercancel', () => { pointer = null; });
  els.restart.addEventListener('click', setup);
  els.retry.addEventListener('click', setup);
  setup();
})();
