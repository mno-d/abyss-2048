(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.AbyssEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SIZE = 4;
  const CELL_COUNT = SIZE * SIZE;
  const DIRS = ['left', 'right', 'up', 'down'];

  function validateBoard(board) {
    if (!Array.isArray(board) || board.length !== CELL_COUNT) {
      throw new TypeError(`board must be an array of ${CELL_COUNT} cells`);
    }
  }

  function getLines(dir) {
    if (!DIRS.includes(dir)) throw new RangeError(`unknown direction: ${dir}`);
    const lines = [];
    for (let i = 0; i < SIZE; i += 1) {
      if (dir === 'left') lines.push([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 3]);
      if (dir === 'right') lines.push([i * 4 + 3, i * 4 + 2, i * 4 + 1, i * 4]);
      if (dir === 'up') lines.push([i, i + 4, i + 8, i + 12]);
      if (dir === 'down') lines.push([i + 12, i + 8, i + 4, i]);
    }
    return lines;
  }

  function processSegment(values, indices, start, end, output, merges) {
    const nums = [];
    for (let p = start; p < end; p += 1) {
      if (values[p] > 0) nums.push(values[p]);
    }

    const packed = [];
    for (let i = 0; i < nums.length; i += 1) {
      if (i + 1 < nums.length && nums[i] === nums[i + 1]) {
        packed.push({ value: nums[i] * 2, merged: true });
        i += 1;
      } else {
        packed.push({ value: nums[i], merged: false });
      }
    }

    packed.forEach((item, offset) => {
      const linePos = start + offset;
      output[linePos] = item.value;
      if (item.merged) merges.push({ value: item.value, index: indices[linePos] });
    });
  }

  function processLine(indices, board) {
    const values = indices.map((i) => board[i]);
    const output = Array(SIZE).fill(0);
    const merges = [];
    let cursor = 0;

    while (cursor < SIZE) {
      if (values[cursor] === -1) {
        output[cursor] = -1;
        cursor += 1;
        continue;
      }
      const start = cursor;
      while (cursor < SIZE && values[cursor] !== -1) cursor += 1;
      processSegment(values, indices, start, cursor, output, merges);
    }

    return { output, merges };
  }

  function computeMove(dir, board) {
    validateBoard(board);
    const next = board.slice();
    const merges = [];

    for (const indices of getLines(dir)) {
      const result = processLine(indices, board);
      indices.forEach((idx, p) => {
        next[idx] = result.output[p];
      });
      merges.push(...result.merges);
    }

    const changed = next.some((value, index) => value !== board[index]);
    return { next, merges, changed };
  }

  function canMove(board) {
    validateBoard(board);
    return DIRS.some((dir) => computeMove(dir, board).changed);
  }

  return { SIZE, CELL_COUNT, DIRS, computeMove, canMove };
});
