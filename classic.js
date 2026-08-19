(() => {
  'use strict';

  const SIZE = 4;
  const START_TILES = 2;
  const els = {
    board: document.querySelector('#gameContainer'),
    tileContainer: document.querySelector('#tileContainer'),
    score: document.querySelector('#score'),
    best: document.querySelector('#best'),
    message: document.querySelector('#gameMessage'),
    messageText: document.querySelector('#messageText'),
    keepPlaying: document.querySelector('#keepPlayingBtn'),
    retry: document.querySelector('#retryBtn'),
    newGame: document.querySelector('#newGameBtn')
  };

  class Tile {
    constructor(position, value = 2) {
      this.x = position.x;
      this.y = position.y;
      this.value = value;
      this.previousPosition = null;
      this.mergedFrom = null;
    }
    savePosition() { this.previousPosition = { x: this.x, y: this.y }; }
    updatePosition(position) { this.x = position.x; this.y = position.y; }
  }

  class Grid {
    constructor(size) {
      this.size = size;
      this.cells = this.empty();
    }
    empty() {
      return Array.from({ length: this.size }, () => Array(this.size).fill(null));
    }
    availableCells() {
      const cells = [];
      for (let x = 0; x < this.size; x += 1) {
        for (let y = 0; y < this.size; y += 1) {
          if (!this.cells[x][y]) cells.push({ x, y });
        }
      }
      return cells;
    }
    randomAvailableCell() {
      const cells = this.availableCells();
      return cells.length ? cells[Math.floor(Math.random() * cells.length)] : null;
    }
    cellsAvailable() { return this.availableCells().length > 0; }
    cellAvailable(cell) { return !this.cellOccupied(cell); }
    cellOccupied(cell) { return !!this.cellContent(cell); }
    cellContent(cell) { return this.withinBounds(cell) ? this.cells[cell.x][cell.y] : null; }
    insertTile(tile) { this.cells[tile.x][tile.y] = tile; }
    removeTile(tile) { this.cells[tile.x][tile.y] = null; }
    withinBounds(position) {
      return position.x >= 0 && position.x < this.size && position.y >= 0 && position.y < this.size;
    }
  }

  const state = {
    grid: null,
    score: 0,
    best: loadBest(),
    over: false,
    won: false,
    keepPlaying: false,
    locked: false
  };

  function loadBest() {
    try { return Math.max(0, Number(localStorage.getItem('classic2048-best')) || 0); }
    catch { return 0; }
  }

  function saveBest() {
    try { localStorage.setItem('classic2048-best', String(state.best)); } catch {}
  }

  function setup() {
    state.grid = new Grid(SIZE);
    state.score = 0;
    state.over = false;
    state.won = false;
    state.keepPlaying = false;
    state.locked = false;
    for (let i = 0; i < START_TILES; i += 1) addRandomTile();
    hideMessage();
    actuate();
  }

  function addRandomTile() {
    if (!state.grid.cellsAvailable()) return;
    const value = Math.random() < .9 ? 2 : 4;
    const cell = state.grid.randomAvailableCell();
    state.grid.insertTile(new Tile(cell, value));
  }

  function getVector(direction) {
    const map = {
      up: { x: 0, y: -1 },
      right: { x: 1, y: 0 },
      down: { x: 0, y: 1 },
      left: { x: -1, y: 0 }
    };
    return map[direction];
  }

  function buildTraversals(vector) {
    const traversals = { x: [], y: [] };
    for (let pos = 0; pos < SIZE; pos += 1) {
      traversals.x.push(pos);
      traversals.y.push(pos);
    }
    if (vector.x === 1) traversals.x.reverse();
    if (vector.y === 1) traversals.y.reverse();
    return traversals;
  }

  function findFarthestPosition(cell, vector) {
    let previous;
    do {
      previous = cell;
      cell = { x: previous.x + vector.x, y: previous.y + vector.y };
    } while (state.grid.withinBounds(cell) && state.grid.cellAvailable(cell));
    return { farthest: previous, next: cell };
  }

  function prepareTiles() {
    forEachTile((tile) => {
      tile.mergedFrom = null;
      tile.savePosition();
    });
  }

  function forEachTile(callback) {
    for (let x = 0; x < SIZE; x += 1) {
      for (let y = 0; y < SIZE; y += 1) {
        const tile = state.grid.cells[x][y];
        if (tile) callback(tile);
      }
    }
  }

  function moveTile(tile, cell) {
    state.grid.cells[tile.x][tile.y] = null;
    state.grid.cells[cell.x][cell.y] = tile;
    tile.updatePosition(cell);
  }

  function positionsEqual(first, second) {
    return first.x === second.x && first.y === second.y;
  }

  function tileMatchesAvailable() {
    for (let x = 0; x < SIZE; x += 1) {
      for (let y = 0; y < SIZE; y += 1) {
        const tile = state.grid.cellContent({ x, y });
        if (!tile) continue;
        for (const vector of [getVector('up'), getVector('right'), getVector('down'), getVector('left')]) {
          const other = state.grid.cellContent({ x: x + vector.x, y: y + vector.y });
          if (other && other.value === tile.value) return true;
        }
      }
    }
    return false;
  }

  function movesAvailable() {
    return state.grid.cellsAvailable() || tileMatchesAvailable();
  }

  function move(direction) {
    if (state.locked || state.over || (state.won && !state.keepPlaying)) return;
    const vector = getVector(direction);
    if (!vector) return;
    const traversals = buildTraversals(vector);
    let moved = false;
    let gained = 0;

    prepareTiles();

    for (const x of traversals.x) {
      for (const y of traversals.y) {
        const cell = { x, y };
        const tile = state.grid.cellContent(cell);
        if (!tile) continue;

        const positions = findFarthestPosition(cell, vector);
        const next = state.grid.cellContent(positions.next);

        if (next && next.value === tile.value && !next.mergedFrom) {
          const merged = new Tile(positions.next, tile.value * 2);
          merged.mergedFrom = [tile, next];

          state.grid.removeTile(tile);
          state.grid.removeTile(next);
          state.grid.insertTile(merged);
          tile.updatePosition(positions.next);

          gained += merged.value;
          if (merged.value === 2048) state.won = true;
        } else {
          moveTile(tile, positions.farthest);
        }

        if (!positionsEqual(cell, tile)) moved = true;
      }
    }

    if (!moved) return;

    state.score += gained;
    if (state.score > state.best) {
      state.best = state.score;
      saveBest();
    }

    addRandomTile();
    actuate(gained);

    if (state.won && !state.keepPlaying) {
      showMessage('won');
      return;
    }
    if (!movesAvailable()) {
      state.over = true;
      showMessage('over');
    }
  }

  function positionClass(position) {
    return `tile-position-${position.x}-${position.y}`;
  }

  function tileClass(value) {
    return value > 2048 ? 'tile-super' : `tile-${value}`;
  }

  function addTile(tile) {
    const wrapper = document.createElement('div');
    const classes = ['tile', tileClass(tile.value)];
    const current = { x: tile.x, y: tile.y };
    const previous = tile.previousPosition;

    if (previous) classes.push(positionClass(previous));
    else classes.push(positionClass(current));
    if (!previous && !tile.mergedFrom) classes.push('new');
    if (tile.mergedFrom) classes.push('merged');

    wrapper.className = classes.join(' ');
    wrapper.textContent = tile.value;

    if (tile.mergedFrom) {
      tile.mergedFrom.forEach((source) => addTile(source));
    }

    els.tileContainer.appendChild(wrapper);

    if (previous && !positionsEqual(previous, current)) {
      requestAnimationFrame(() => {
        wrapper.classList.remove(positionClass(previous));
        wrapper.classList.add(positionClass(current));
      });
    }
  }

  function actuate(gained = 0) {
    els.tileContainer.innerHTML = '';
    forEachTile(addTile);
    els.score.textContent = state.score;
    els.best.textContent = state.best;
    if (gained) scoreAddition(gained);
  }

  function scoreAddition(amount) {
    const bubble = document.createElement('span');
    bubble.className = 'score-addition';
    bubble.textContent = `+${amount}`;
    els.score.parentElement.appendChild(bubble);
    setTimeout(() => bubble.remove(), 700);
  }

  function showMessage(type) {
    state.locked = true;
    els.message.classList.add('show');
    els.message.classList.toggle('won', type === 'won');
    els.keepPlaying.style.display = type === 'won' ? '' : 'none';
    els.messageText.textContent = type === 'won' ? 'You win!' : 'Game over!';
  }

  function hideMessage() {
    els.message.classList.remove('show', 'won');
    state.locked = false;
  }

  let pointer = null;
  els.board.addEventListener('pointerdown', (event) => {
    if (state.locked) return;
    pointer = { x: event.clientX, y: event.clientY };
    els.board.setPointerCapture?.(event.pointerId);
  });

  els.board.addEventListener('pointerup', (event) => {
    if (!pointer) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    pointer = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
    else move(dy > 0 ? 'down' : 'up');
  });

  document.addEventListener('keydown', (event) => {
    const map = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
    const direction = map[event.key];
    if (!direction) return;
    event.preventDefault();
    move(direction);
  });

  els.newGame.addEventListener('click', setup);
  els.retry.addEventListener('click', setup);
  els.keepPlaying.addEventListener('click', () => {
    state.keepPlaying = true;
    hideMessage();
    if (!movesAvailable()) {
      state.over = true;
      showMessage('over');
    }
  });

  els.best.textContent = state.best;
  setup();
})();
