(() => {
  'use strict';

  const { SIZE, CELL_COUNT, computeMove: engineComputeMove, canMove: engineCanMove } = window.AbyssEngine;
  const { tileDamageMultiplier, tileUpgradePool, insightGain } = window.AbyssRules;
  const CENTER = new Set([5, 6, 9, 10]);
  const CORNERS = new Set([0, 3, 12, 15]);

  const $ = (q) => document.querySelector(q);
  const els = {
    combat: $('#combatScreen'), start: $('#startScreen'), choice: $('#choiceScreen'), result: $('#resultScreen'),
    board: $('#board'), floor: $('#floorLabel'), insight: $('#insightLabel'), enemyType: $('#enemyType'), enemyName: $('#enemyName'),
    hpText: $('#hpText'), hpBar: $('#hpBar'), moves: $('#movesText'), rule: $('#ruleBanner'), damage: $('#damageFloat'),
    enemyCard: $('#enemyCard'), objectiveHp: $('#objectiveHp'), objectiveMoves: $('#objectiveMoves'), pace: $('#paceLabel'), runProgress: $('#runProgress'),
    combatCoach: $('#combatCoach'), buildStrip: $('#buildStrip'), potionRow: $('#potionRow'), relicCount: $('#relicCount'), choiceKicker: $('#choiceKicker'), choiceTitle: $('#choiceTitle'),
    choiceSubtitle: $('#choiceSubtitle'), choiceCards: $('#choiceCards'), choiceSkip: $('#choiceSkipBtn'), eventActions: $('#eventActions'), resultKicker: $('#resultKicker'), resultTitle: $('#resultTitle'),
    resultText: $('#resultText'), resultStats: $('#resultStats'), resultSigil: $('#resultSigil'), shareRun: $('#shareRunBtn'), bestFloor: $('#bestFloor'), clearCount: $('#clearCount'), toast: $('#toast'),
    relicDialog: $('#relicDialog'), relicList: $('#relicList')
  };

  const ENEMIES = {
    z1n1: { id: 'z1n1', name: 'Drowned Thrall', family: 'THE DROWNED', hp: 12, moves: 6, kind: 'normal' },
    z1n2: { id: 'z1n2', name: 'Shore Acolyte', family: 'WHISPERING CULT', hp: 20, moves: 7, kind: 'normal' },
    z1d: { id: 'z1d', name: 'Deep Spawn', family: 'THE DROWNED', hp: 28, moves: 7, kind: 'normal' },
    z1c: { id: 'z1c', name: 'Chanting Neophyte', family: 'WHISPERING CULT', hp: 24, moves: 6, kind: 'normal' },
    z1e: { id: 'z1e', name: 'Barnacled Oracle', family: 'ELITE · THE DROWNED', hp: 48, moves: 8, kind: 'elite', rule: '4として生成された合体ダメージは無効。', special: 'ignore4' },
    z2n1: { id: 'z2n1', name: 'Veiled Cultist', family: 'WHISPERING CULT', hp: 40, moves: 7, kind: 'normal' },
    z2n2: { id: 'z2n2', name: 'Salt-Mouthed Hound', family: 'THE DROWNED', hp: 56, moves: 8, kind: 'normal' },
    z2d: { id: 'z2d', name: 'Black-Tide Witness', family: 'THE DROWNED', hp: 72, moves: 8, kind: 'normal' },
    z2c: { id: 'z2c', name: 'Ashen Cantor', family: 'WHISPERING CULT', hp: 64, moves: 7, kind: 'normal' },
    z2e: { id: 'z2e', name: 'Priest of the Black Reef', family: 'ELITE · WHISPERING CULT', hp: 112, moves: 9, kind: 'elite', rule: '中央4マスで生まれた合体ダメージは50%になる。', special: 'centerHalf' },
    z3n1: { id: 'z3n1', name: 'Starved Shoggoth', family: 'THINGS BETWEEN STARS', hp: 96, moves: 8, kind: 'normal' },
    z3d: { id: 'z3d', name: 'Unformed Thing', family: 'THINGS BETWEEN STARS', hp: 160, moves: 9, kind: 'normal' },
    z3c: { id: 'z3c', name: 'Moonless Apostle', family: 'WHISPERING CULT', hp: 128, moves: 8, kind: 'normal' },
    z3e: { id: 'z3e', name: 'Spawn of the Threshold', family: 'ELITE · THINGS BETWEEN STARS', hp: 256, moves: 10, kind: 'elite', rule: '3MOVEごとに空きマス1つが封印される。', special: 'sealEvery3' },
    boss: { id: 'boss', name: 'The Sleeper Below', family: 'FINAL BOSS · THE ABYSS', hp: 512, moves: 14, kind: 'boss', rule: '16未満の合体ダメージは50%。8MOVE後は2しか出現しない。', special: 'boss' }
  };

  const RUN_STEPS = [
    { type: 'combat', enemy: 'z1n1', zone: 1 },
    { type: 'combat', enemy: 'z1n2', zone: 1 },
    { type: 'route', zone: 1 },
    { type: 'routedCombat', zone: 1 },
    { type: 'combat', enemy: 'z1e', zone: 1 },
    { type: 'combat', enemy: 'z2n1', zone: 2 },
    { type: 'combat', enemy: 'z2n2', zone: 2 },
    { type: 'route', zone: 2 },
    { type: 'routedCombat', zone: 2 },
    { type: 'combat', enemy: 'z2e', zone: 2 },
    { type: 'combat', enemy: 'z3n1', zone: 3 },
    { type: 'route', zone: 3 },
    { type: 'routedCombat', zone: 3 },
    { type: 'combat', enemy: 'z3e', zone: 3 },
    { type: 'combat', enemy: 'boss', zone: 4 }
  ];

  const ROUTES = {
    1: [
      { id: 'drowned', title: 'Drowned Chapel', family: 'THE DROWNED', enemy: 'z1d', desc: 'HPは高め、MOVEは多め。次の通常戦だけポーション率 +10%。', potionBonus: .10 },
      { id: 'cult', title: 'Whispering Archive', family: 'WHISPERING CULT', enemy: 'z1c', desc: 'HPは低め、MOVEは少ない。勝利時 INSIGHT +1。', insightBonus: 1 }
    ],
    2: [
      { id: 'drowned', title: 'Black-Tide Causeway', family: 'THE DROWNED', enemy: 'z2d', desc: '大きな数字を育てやすい長期戦。ポーション率 +10%。', potionBonus: .10 },
      { id: 'cult', title: 'Hall of Soft Voices', family: 'WHISPERING CULT', enemy: 'z2c', desc: '短いMOVEでの効率勝負。勝利時 INSIGHT +1。', insightBonus: 1 }
    ],
    3: [
      { id: 'drowned', title: 'Sea Without a Shore', family: 'THINGS BETWEEN STARS', enemy: 'z3d', desc: 'HP160。大きな合体を要求する危険な長期戦。ポーション率 +15%。', potionBonus: .15 },
      { id: 'cult', title: 'The Last Litany', family: 'WHISPERING CULT', enemy: 'z3c', desc: 'HP128だがMOVEは8。勝利時 INSIGHT +2。', insightBonus: 2 }
    ]
  };

  const RELICS = [
    { id: 'carved-tooth', rarity: 'common', name: 'Carved Tooth', desc: '16以上の合体ダメージ +15%。' },
    { id: 'salt-coin', rarity: 'common', name: 'Salt-Crusted Coin', desc: '4と8の合体ダメージ +25%。' },
    { id: 'watcher-lens', rarity: 'common', name: 'Watcher’s Lens', desc: '各戦闘、最初のダメージを与える合体 +40%。' },
    { id: 'last-candle', rarity: 'common', name: 'Last Candle', desc: '最後のMOVEに発生した合体ダメージ +35%。' },
    { id: 'ivory-chip', rarity: 'common', name: 'Ivory Chip', desc: '4の自然出現率を10%から18%へ。' },
    { id: 'drowned-bell', rarity: 'common', name: 'Drowned Bell', desc: '残りMOVEが2以上で撃破すると INSIGHT +1。' },
    { id: 'old-compass', rarity: 'common', name: 'Old Compass', desc: '外周マスで生まれた合体ダメージ +12%。' },
    { id: 'ink-ledger', rarity: 'common', name: 'Ink-Stained Ledger', desc: '通常敵のポーションドロップ率を40%へ。' },
    { id: 'cold-number', rarity: 'common', name: 'Cold Iron Number', desc: '各戦闘、初めて32以上を作ると追加8ダメージ。' },
    { id: 'moth-page', rarity: 'common', name: 'Moth-Eaten Page', desc: '戦闘開始時の2枚のうち1枚は必ず4。' },
    { id: 'corner-idol', rarity: 'rare', name: 'Corner Idol', desc: '四隅で生まれた合体ダメージ +50%。' },
    { id: 'fourth-moon', rarity: 'rare', name: 'Eye of the Fourth Moon', desc: '4の自然出現率を30%へ。' },
    { id: 'persistent-thought', rarity: 'rare', name: 'Persistent Thought', desc: '前戦の最大タイル1枚を次戦へそのまま持ち越す。' },
    { id: 'apostate-geometry', rarity: 'rare', name: 'Apostate’s Geometry', desc: '中央4マスで生まれた合体ダメージ +35%。' },
    { id: 'choir-one', rarity: 'rare', name: 'Choir of One', desc: '1MOVEで合体が1回だけなら、そのダメージ +35%。' },
    { id: 'pale-mutation', rarity: 'rare', name: 'Pale Mutation', desc: '自然出現した4が20%の確率で8になる。' },
    { id: 'board-remembers', rarity: 'eldritch', name: 'The Board Remembers', desc: '盤面を戦闘間で完全持ち越し。以後の敵HP +20%。' },
    { id: 'black-star', rarity: 'eldritch', name: 'Black Star Arithmetic', desc: '全合体ダメージ ×1.6。以後の敵HP ×1.35。' },
    { id: 'final-equation', rarity: 'eldritch', name: 'The Final Equation', desc: '64以上の合体ダメージ×2。8以下の合体ダメージは0。' },
    { id: 'name-beneath', rarity: 'eldritch', name: 'Name Beneath Numbers', desc: '毎戦4と4から開始。ポーションはドロップしなくなる。' },
    { id: 'dream-reset', rarity: 'eldritch', name: 'Dream Without Reset', desc: '前戦の最大2タイルを1段階下げて次戦へ持ち越す。' }
  ];

  const POTIONS = [
    { id: 'time', name: 'Tincture of Time', short: '+1 MOVE', use: () => { state.moves += 1; return true; } },
    { id: 'salt', name: 'Black Salt', short: 'REMOVE 2s', use: () => {
      const has = state.board.some(v => v === 2); if (!has) return false;
      state.board = state.board.map(v => v === 2 ? 0 : v);
      if (!state.board.some(v => v > 0)) putTile(4);
      return true;
    }},
    { id: 'echo', name: 'Echo Ichor', short: 'NEXT +50%', use: () => { if (state.echoIchor) return false; state.echoIchor = true; return true; } },
    { id: 'eye', name: 'Fourth Eye', short: 'NEXT IS 4', use: () => { if (state.nextSpawn4) return false; state.nextSpawn4 = true; return true; } }
  ];

  const state = {
    board: Array(CELL_COUNT).fill(0), step: 0, screen: 'start', zone: 0, enemy: null, enemyHp: 0, enemyMaxHp: 0,
    moves: 0, movesStart: 0, movesUsed: 0, insight: 0, relics: [], potions: [], route: null, routeBonus: null,
    previousBoard: null, lastMerged: new Set(), lastDirection: null, lastSpawned: -1, locked: false, totalDamage: 0, enemiesDefeated: 0, maxTile: 0,
    tileUpgrades: {}, nextEliteRare: false, eventBuys: {}, battleFirstDamageDone: false, battleTriggered32: false, echoIchor: false, nextSpawn4: false, currentCombatOrdinal: 0
  };

  function hasRelic(id) { return state.relics.some(r => r.id === id); }
  function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function cloneEnemy(enemy) { return { ...enemy }; }

  function loadCareer() {
    try {
      return {
        best: Math.max(0, Number(localStorage.getItem('abyss2048-best')) || 0),
        clears: Math.max(0, Number(localStorage.getItem('abyss2048-clears')) || 0)
      };
    } catch { return { best: 0, clears: 0 }; }
  }

  const career = loadCareer();
  function renderCareer() {
    els.bestFloor.textContent = `${Math.min(12, career.best)} / 12`;
    els.clearCount.textContent = career.clears;
  }

  function recordCareer(won) {
    career.best = Math.max(career.best, Math.min(12, state.enemiesDefeated));
    if (won) career.clears += 1;
    try {
      localStorage.setItem('abyss2048-best', String(career.best));
      localStorage.setItem('abyss2048-clears', String(career.clears));
    } catch {}
    renderCareer();
  }

  function setScreen(name) {
    state.screen = name;
    document.body.dataset.screen = name;
    els.start.classList.toggle('is-hidden', name !== 'start');
    els.combat.classList.toggle('is-hidden', name !== 'combat');
    els.choice.classList.toggle('is-hidden', name !== 'choice');
    els.result.classList.toggle('is-hidden', name !== 'result');
  }

  let toastTimer;
  let audioCtx = null;
  function toast(text) {
    clearTimeout(toastTimer); els.toast.textContent = text; els.toast.classList.add('show');
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 1800);
  }

  function tone(freq, duration = .06, type = 'sine', volume = .025, delay = 0) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx ||= new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const start = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + duration);
    } catch {}
  }

  function hitCue(value) {
    const base = Math.min(900, 190 + Math.log2(Math.max(2, value)) * 62);
    tone(base, .055, 'triangle', .028);
    tone(base * 1.5, .045, 'sine', .018, .028);
  }

  function rewardCue() {
    tone(420, .06, 'sine', .022);
    tone(630, .08, 'triangle', .018, .045);
  }

  function victoryCue() {
    tone(300, .07, 'triangle', .026);
    tone(450, .08, 'triangle', .024, .055);
    tone(675, .11, 'sine', .02, .11);
  }

  function updateTop() {
    els.insight.textContent = state.insight;
    els.floor.textContent = state.screen === 'combat' ? `${state.currentCombatOrdinal}/12` : (state.zone ? `Z${state.zone}` : '—');
    els.relicCount.textContent = state.relics.length;
    els.runProgress.style.width = `${Math.min(100, Math.max(0, ((state.step + (state.screen === 'result' ? 1 : 0)) / RUN_STEPS.length) * 100))}%`;

    const upgrades = Object.entries(state.tileUpgrades)
      .filter(([, level]) => level > 0)
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .map(([value, level]) => `${value}×${100 + level * 25}%`);
    const relicNames = state.relics.slice(0, 2).map(r => r.name);
    const extraRelics = state.relics.length > 2 ? `+${state.relics.length - 2} RELICS` : '';
    const pact = state.nextEliteRare ? 'RARE PACT' : '';
    const parts = [...upgrades, ...relicNames, pact, extraRelics].filter(Boolean);
    els.buildStrip.textContent = parts.length ? parts.join(' · ') : 'NO NUMBER UPGRADES · NO RELICS';
  }

  function resetRun() {
    Object.assign(state, {
      board: Array(CELL_COUNT).fill(0), step: 0, screen: 'start', zone: 0, enemy: null, enemyHp: 0, enemyMaxHp: 0,
      moves: 0, movesStart: 0, movesUsed: 0, insight: 0, relics: [], potions: [], route: null, routeBonus: null,
      previousBoard: null, lastMerged: new Set(), lastDirection: null, lastSpawned: -1, locked: false, totalDamage: 0, enemiesDefeated: 0, maxTile: 0,
      tileUpgrades: {}, nextEliteRare: false, eventBuys: {}, battleFirstDamageDone: false, battleTriggered32: false, echoIchor: false, nextSpawn4: false, currentCombatOrdinal: 0
    });
    updateTop();
  }

  function startRun() {
    resetRun();
    state.screen = 'combat';
    advanceStep();
  }

  function advanceStep() {
    if (state.step >= RUN_STEPS.length) return finishRun(true);
    const step = RUN_STEPS[state.step];
    state.zone = step.zone;
    updateTop();
    if (step.type === 'route') return showRouteChoice(step.zone);
    if (step.type === 'routedCombat') {
      const choice = state.route || ROUTES[step.zone][0];
      return startBattle(ENEMIES[choice.enemy], step.zone);
    }
    return startBattle(ENEMIES[step.enemy], step.zone);
  }

  function spawnBaseValue(forceFour = false) {
    if (forceFour || state.nextSpawn4) { state.nextSpawn4 = false; return 4; }
    let chance4 = .10;
    if (hasRelic('ivory-chip')) chance4 = Math.max(chance4, .18);
    if (hasRelic('fourth-moon')) chance4 = Math.max(chance4, .30);
    if (state.enemy?.special === 'boss' && state.movesUsed >= 8) chance4 = 0;
    let value = Math.random() < chance4 ? 4 : 2;
    if (value === 4 && hasRelic('pale-mutation') && Math.random() < .20) value = 8;
    return value;
  }

  function randomEmptyIndex(board = state.board) {
    const empty = board.map((v, i) => v === 0 ? i : -1).filter(i => i >= 0);
    return empty.length ? rand(empty) : -1;
  }

  function putTile(value) {
    const i = randomEmptyIndex();
    if (i >= 0) state.board[i] = value;
    return i;
  }

  function setupBattleBoard() {
    const prev = state.previousBoard ? state.previousBoard.slice() : null;
    if (hasRelic('board-remembers') && prev && prev.some(v => v !== 0)) {
      state.board = prev;
      return;
    }

    state.board = Array(CELL_COUNT).fill(0);
    let carry = [];
    const prevNumbers = prev ? prev.filter(v => v > 0).sort((a, b) => b - a) : [];
    if (hasRelic('dream-reset') && prevNumbers.length) {
      carry = prevNumbers.slice(0, 2).map(v => Math.max(2, v / 2));
    } else if (hasRelic('persistent-thought') && prevNumbers.length) {
      carry = [prevNumbers[0]];
    }

    carry.slice(0, 2).forEach(v => putTile(v));
    const needed = 2 - Math.min(2, carry.length);
    for (let n = 0; n < needed; n++) {
      let v;
      if (hasRelic('name-beneath')) v = 4;
      else if (hasRelic('moth-page') && !state.board.includes(4) && n === 0) v = 4;
      else v = spawnBaseValue(false);
      putTile(v);
    }
  }

  function startBattle(enemySpec, zone) {
    state.currentCombatOrdinal += 1;
    state.enemy = cloneEnemy(enemySpec);
    state.zone = zone;
    els.enemyCard.dataset.kind = enemySpec.kind;
    els.enemyCard.classList.remove('defeated');
    state.movesUsed = 0;
    state.movesStart = enemySpec.moves;
    state.moves = enemySpec.moves;
    state.battleFirstDamageDone = false;
    state.battleTriggered32 = false;
    state.echoIchor = false;
    state.nextSpawn4 = false;
    state.lastMerged = new Set();
    state.locked = false;

    let hpMult = 1;
    if (hasRelic('board-remembers')) hpMult *= 1.20;
    if (hasRelic('black-star')) hpMult *= 1.35;
    state.enemyMaxHp = Math.round(enemySpec.hp * hpMult);
    state.enemyHp = state.enemyMaxHp;

    setupBattleBoard();
    setScreen('combat');
    els.combatCoach.classList.toggle('is-hidden', state.currentCombatOrdinal !== 1);
    updateCombatUI();
    renderBoard();
    updatePotions();
    updateTop();

    if (!canMove()) return finishRun(false, 'NO LEGAL MOVE AT BATTLE START');
  }

  function computeMove(dir, board = state.board) {
    return engineComputeMove(dir, board);
  }

  function canMove() {
    return engineCanMove(state.board);
  }

  function isOuter(index) {
    const r = Math.floor(index / 4), c = index % 4;
    return r === 0 || r === 3 || c === 0 || c === 3;
  }

  function damageForMerge(merge, mergeCount, movesBefore) {
    const v = merge.value, idx = merge.index;
    let damage = v;
    const tileLevel = state.tileUpgrades[v] || 0;
    damage *= tileDamageMultiplier(tileLevel);

    if (state.enemy.special === 'ignore4' && v === 4) damage = 0;
    if (state.enemy.special === 'centerHalf' && CENTER.has(idx)) damage *= .5;
    if (state.enemy.special === 'boss' && v < 16) damage *= .5;

    if (hasRelic('final-equation')) {
      if (v <= 8) damage = 0;
      else if (v >= 64) damage *= 2;
    }
    if (hasRelic('carved-tooth') && v >= 16) damage *= 1.15;
    if (hasRelic('salt-coin') && (v === 4 || v === 8)) damage *= 1.25;
    if (hasRelic('watcher-lens') && !state.battleFirstDamageDone && damage > 0) damage *= 1.40;
    if (hasRelic('last-candle') && movesBefore === 1) damage *= 1.35;
    if (hasRelic('old-compass') && isOuter(idx)) damage *= 1.12;
    if (hasRelic('corner-idol') && CORNERS.has(idx)) damage *= 1.50;
    if (hasRelic('apostate-geometry') && CENTER.has(idx)) damage *= 1.35;
    if (hasRelic('choir-one') && mergeCount === 1) damage *= 1.35;
    if (hasRelic('black-star')) damage *= 1.60;
    if (state.echoIchor && damage > 0) { damage *= 1.50; state.echoIchor = false; }
    if (hasRelic('cold-number') && v >= 32 && !state.battleTriggered32) { damage += 8; state.battleTriggered32 = true; }

    if (damage > 0) state.battleFirstDamageDone = true;
    return Math.max(0, Math.round(damage));
  }

  function spawnSeal() {
    const i = randomEmptyIndex();
    if (i >= 0) { state.board[i] = -1; toast('A CELL WAS SEALED'); }
  }

  function doMove(dir) {
    if (state.screen !== 'combat' || state.locked) return;
    const result = computeMove(dir);
    if (!result.changed) { toast('NO MOVEMENT'); return; }

    const movesBefore = state.moves;
    state.board = result.next;
    state.moves -= 1;
    state.movesUsed += 1;
    state.lastDirection = dir;
    state.lastSpawned = -1;
    state.lastMerged = new Set(result.merges.map(m => m.index));

    let damage = 0;
    for (const merge of result.merges) damage += damageForMerge(merge, result.merges.length, movesBefore);
    if (damage > 0) {
      state.enemyHp = Math.max(0, state.enemyHp - damage);
      state.totalDamage += damage;
      showDamage(damage);
    }

    if (randomEmptyIndex() >= 0) state.lastSpawned = putTile(spawnBaseValue(false));
    if (state.enemy.special === 'sealEvery3' && state.movesUsed % 3 === 0 && state.enemyHp > 0) spawnSeal();

    state.maxTile = Math.max(state.maxTile, ...state.board.filter(v => v > 0));
    renderBoard();
    updateCombatUI();

    if (state.enemyHp <= 0) {
      state.locked = true;
      els.enemyCard.classList.add('defeated');
      victoryCue();
      state.previousBoard = state.board.map(v => v === -1 ? 0 : v);
      setTimeout(handleVictory, 380);
      return;
    }
    if (state.moves <= 0) return finishRun(false, 'OUT OF MOVES');
    if (!canMove()) return finishRun(false, 'NO LEGAL MOVES');
  }

  function showDamage(value) {
    els.damage.textContent = `-${value}`;
    els.damage.classList.remove('show');
    void els.damage.offsetWidth;
    els.damage.classList.add('show');
    els.enemyCard.classList.remove('hit');
    void els.enemyCard.offsetWidth;
    els.enemyCard.classList.add('hit');
    els.combatCoach.classList.add('is-hidden');
    navigator.vibrate?.(Math.min(28, 8 + Math.floor(value / 16) * 3));
    hitCue(value);
  }

  function updateCombatUI() {
    els.enemyType.textContent = state.enemy.family;
    els.enemyName.textContent = state.enemy.name;
    els.hpText.textContent = `${state.enemyHp} / ${state.enemyMaxHp}`;
    els.hpBar.style.width = `${Math.max(0, state.enemyHp / state.enemyMaxHp * 100)}%`;
    els.moves.textContent = state.moves;
    els.objectiveHp.textContent = state.enemyHp;
    els.objectiveMoves.textContent = state.moves;
    els.pace.textContent = state.enemyHp > 0 && state.moves > 0 ? `PACE ${Math.ceil(state.enemyHp / state.moves)} / MOVE` : 'PACE —';
    const danger = state.moves <= 2 && state.enemyHp > 0;
    els.moves.classList.toggle('moves-danger', danger);
    els.enemyCard.classList.toggle('danger', danger);
    if (state.enemy.rule) { els.rule.textContent = state.enemy.rule; els.rule.classList.remove('is-hidden'); }
    else els.rule.classList.add('is-hidden');
    updateTop();
  }

  function tileDisplay(value) { return value === -1 ? '◆' : (value || ''); }
  function renderBoard() {
    els.board.innerHTML = '';
    state.board.forEach((value, index) => {
      const cell = document.createElement('div');
      cell.className = 'cell';
      if (value === -1) { cell.dataset.seal = 'true'; cell.title = '封印マス'; }
      else if (value) {
        cell.dataset.value = String(value);
        const boostLevel = state.tileUpgrades[value] || 0;
        if (boostLevel > 0) {
          cell.classList.add('boosted');
          cell.dataset.boost = String(boostLevel);
        }
      }
      const merged = state.lastMerged.has(index);
      if (merged) cell.classList.add('merged');
      else if (value > 0 && state.lastDirection && index !== state.lastSpawned) cell.classList.add(`slid-${state.lastDirection}`);
      if (index === state.lastSpawned) cell.classList.add('spawned');
      cell.textContent = tileDisplay(value);
      els.board.appendChild(cell);
    });
    state.lastMerged = new Set();
    state.lastDirection = null;
    state.lastSpawned = -1;
  }

  function potionDropChance() {
    if (hasRelic('name-beneath')) return 0;
    let p = hasRelic('ink-ledger') ? .40 : .30;
    p += state.routeBonus?.potionBonus || 0;
    return Math.min(.75, p);
  }

  function maybeDropPotion() {
    if (state.potions.length >= 2) return;
    if (Math.random() >= potionDropChance()) return;
    const p = { ...rand(POTIONS) };
    state.potions.push(p);
    toast(`POTION: ${p.name}`);
  }

  function updatePotions() {
    els.potionRow.innerHTML = '';
    for (let i = 0; i < 2; i++) {
      const p = state.potions[i];
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'potion-btn'; btn.disabled = !p;
      btn.innerHTML = p ? `<b>${p.name}</b><span>${p.short}</span>` : '<b>EMPTY</b><span>POTION SLOT</span>';
      if (p) btn.addEventListener('click', () => usePotion(i));
      els.potionRow.appendChild(btn);
    }
  }

  function usePotion(index) {
    if (state.screen !== 'combat' || state.locked) return;
    const p = state.potions[index]; if (!p) return;
    const ok = p.use();
    if (!ok) { toast('CANNOT USE NOW'); return; }
    state.potions.splice(index, 1);
    renderBoard(); updateCombatUI(); updatePotions();
    toast(`${p.name} USED`);
    if (!canMove() && state.enemyHp > 0) finishRun(false, 'NO LEGAL MOVES');
  }

  function handleVictory() {
    state.enemiesDefeated += 1;
    const elite = state.enemy.kind === 'elite', boss = state.enemy.kind === 'boss';
    const gain = insightGain({
      elite,
      unusedMoves: state.moves,
      routeBonus: state.routeBonus?.insightBonus || 0,
      drownedBell: hasRelic('drowned-bell')
    });
    state.insight += gain;
    updateTop();

    if (boss) return finishRun(true);
    if (!elite) maybeDropPotion();
    state.routeBonus = null;
    state.step += 1;

    if (elite) return showRelicReward();
    toast(`+${gain} INSIGHT`);
    setTimeout(showTileUpgradeReward, 360);
  }

  function weightedRarity() {
    const x = Math.random();
    if (x < .05) return 'eldritch';
    if (x < .35) return 'rare';
    return 'common';
  }

  function relicOffers(count = 3) {
    const owned = new Set(state.relics.map(r => r.id));
    const picked = new Set();
    const offers = [];
    for (let n = 0; n < count; n++) {
      let rarity = (n === 0 && state.nextEliteRare) ? (Math.random() < .15 ? 'eldritch' : 'rare') : weightedRarity();
      let pool = RELICS.filter(r => r.rarity === rarity && !owned.has(r.id) && !picked.has(r.id));
      if (!pool.length) pool = RELICS.filter(r => !owned.has(r.id) && !picked.has(r.id));
      if (!pool.length) break;
      const item = rand(pool); picked.add(item.id); offers.push(item);
    }
    if (state.nextEliteRare) state.nextEliteRare = false;
    return offers;
  }

  function configureSkip(show, label = 'SKIP REWARD', onSkip = advanceStep) {
    els.choiceSkip.classList.toggle('is-hidden', !show);
    els.choiceSkip.textContent = label;
    els.choiceSkip.onclick = show ? onSkip : null;
  }

  function showTileUpgradeReward() {
    setScreen('choice');
    els.choiceKicker.textContent = 'ENEMY DEFEATED';
    els.choiceTitle.textContent = 'Strengthen a Number';
    els.choiceSubtitle.textContent = 'このラン中、その数字が合体で生まれた時のダメージを強化する。';
    els.choiceCards.innerHTML = '';
    els.eventActions.classList.add('is-hidden');
    configureSkip(true, 'SKIP NUMBER UPGRADE · +2 INSIGHT', () => {
      state.insight += 2;
      updateTop();
      toast('+2 INSIGHT');
      advanceStep();
    });
    const pool = tileUpgradePool(state.zone).slice().sort(() => Math.random() - .5).slice(0, 3);
    pool.forEach(value => {
      const level = state.tileUpgrades[value] || 0;
      const current = Math.round(value * (1 + level * .25));
      const next = Math.round(value * (1 + (level + 1) * .25));
      const card = document.createElement('article');
      card.className = 'choice-card number-choice';
      card.innerHTML = `<div class="rarity">NUMBER UPGRADE · LV ${level + 1}</div><h3>${value}</h3><div class="merge-equation">${value / 2} + ${value / 2} → ${value}</div><p><span>${current} DAMAGE</span> → <b>${next} DAMAGE</b></p><button type="button">UPGRADE</button>`;
      card.querySelector('button').addEventListener('click', () => {
        state.tileUpgrades[value] = level + 1;
        rewardCue();
        toast(`${value}: ${current} → ${next} DAMAGE`);
        advanceStep();
      });
      els.choiceCards.appendChild(card);
    });
  }

  function showRelicReward() {
    setScreen('choice');
    els.choiceKicker.textContent = 'ELITE DEFEATED';
    els.choiceTitle.textContent = 'Choose a Relic';
    els.choiceSubtitle.textContent = 'ひとつ選ぶか、何も取らずに進める。レアな遺物ほどルールそのものを曲げる。';
    els.choiceCards.innerHTML = '';
    els.eventActions.classList.add('is-hidden');
    configureSkip(true, 'SKIP RELIC · +5 INSIGHT', () => {
      state.insight += 5;
      updateTop();
      toast('+5 INSIGHT');
      advanceStep();
    });
    relicOffers(3).forEach(relic => {
      const card = document.createElement('article');
      const glyph = relic.rarity === 'eldritch' ? '◉' : relic.rarity === 'rare' ? '✦' : '◇';
      card.className = `choice-card relic-choice ${relic.rarity}`;
      card.dataset.glyph = glyph;
      card.innerHTML = `<div class="rarity">${relic.rarity.toUpperCase()}</div><h3>${relic.name}</h3><p>${relic.desc}</p><button type="button">TAKE</button>`;
      card.querySelector('button').addEventListener('click', () => {
        state.relics.push(relic); rewardCue(); updateTop(); toast(`${relic.name} ACQUIRED`); advanceStep();
      });
      els.choiceCards.appendChild(card);
    });
  }

  function renderEventActions(zone) {
    const key = String(state.step);
    els.choiceSubtitle.textContent = `INSIGHT ${state.insight} · 取引してから次の敵系統を選ぶ。`;
    const potionUsed = !!state.eventBuys[`${key}:potion`];
    const rareUsed = !!state.eventBuys[`${key}:rare`];
    els.eventActions.classList.remove('is-hidden');
    els.eventActions.innerHTML = `
      <article class="event-action">
        <span class="cost">4 INSIGHT</span>
        <h3>Drowned Shrine</h3>
        <p>ランダムなポーションを1個得る。</p>
        <button type="button" data-event-buy="potion">${potionUsed ? 'TAKEN' : 'BUY POTION'}</button>
      </article>
      <article class="event-action">
        <span class="cost">6 INSIGHT</span>
        <h3>Whisper Tax</h3>
        <p>次のエリート報酬にRare以上を1枠保証。</p>
        <button type="button" data-event-buy="rare">${rareUsed || state.nextEliteRare ? 'BOUND' : 'MAKE PACT'}</button>
      </article>`;

    const potionButton = els.eventActions.querySelector('[data-event-buy="potion"]');
    potionButton.disabled = potionUsed || state.insight < 4 || state.potions.length >= 2;
    potionButton.addEventListener('click', () => {
      state.insight -= 4;
      state.potions.push({ ...rand(POTIONS) });
      rewardCue();
      state.eventBuys[`${key}:potion`] = true;
      updateTop();
      toast('POTION ACQUIRED');
      renderEventActions(zone);
    });

    const rareButton = els.eventActions.querySelector('[data-event-buy="rare"]');
    rareButton.disabled = rareUsed || state.nextEliteRare || state.insight < 6;
    rareButton.addEventListener('click', () => {
      state.insight -= 6;
      state.nextEliteRare = true;
      rewardCue();
      state.eventBuys[`${key}:rare`] = true;
      updateTop();
      toast('NEXT ELITE: RARE+ GUARANTEED');
      renderEventActions(zone);
    });
  }

  function showRouteChoice(zone) {
    setScreen('choice');
    els.choiceKicker.textContent = `EVENT GATE · ZONE ${zone}`;
    els.choiceTitle.textContent = 'Choose the Descent';
    els.choiceSubtitle.textContent = `INSIGHT ${state.insight} · 取引してから次の敵系統を選ぶ。`;
    els.choiceCards.innerHTML = '';
    renderEventActions(zone);
    configureSkip(false);
    ROUTES[zone].forEach(route => {
      const enemy = ENEMIES[route.enemy];
      const card = document.createElement('article');
      card.className = 'choice-card route-choice';
      card.innerHTML = `<div class="rarity">${route.family}</div><h3>${route.title}</h3><div class="route-preview"><span>NEXT</span><b>${enemy.name}</b><strong>HP ${enemy.hp}</strong><strong>${enemy.moves} MOVES</strong></div><p>${route.desc}</p><button type="button">TAKE THIS ROUTE</button>`;
      card.querySelector('button').addEventListener('click', () => {
        state.route = route; state.routeBonus = { potionBonus: route.potionBonus || 0, insightBonus: route.insightBonus || 0 };
        state.step += 1; advanceStep();
      });
      els.choiceCards.appendChild(card);
    });
  }

  function finishRun(won, reason = '') {
    state.locked = true;
    recordCareer(won);
    setScreen('result');
    els.resultSigil.textContent = won ? '◉' : '✦';
    els.resultKicker.textContent = won ? 'THE SLEEPER FALLS SILENT' : 'THE ABYSS CLAIMS YOU';
    els.resultTitle.textContent = won ? 'RUN CLEARED' : 'RUN ENDED';
    els.resultText.textContent = won ? '深淵を越えた。次のランでは、別の遺物が待っている。' : (reason || 'You were not ready for what waited below.');
    els.resultStats.innerHTML = `
      <div><b>${state.enemiesDefeated}</b><span>ENEMIES</span></div>
      <div><b>${state.maxTile || 0}</b><span>MAX TILE</span></div>
      <div><b>${state.totalDamage}</b><span>DAMAGE</span></div>`;
    updateTop();
  }

  async function shareRun() {
    const status = state.enemiesDefeated >= 12 ? 'CLEARED' : `FLOOR ${state.currentCombatOrdinal}`;
    const text = `ABYSS 2048 · ${status} · MAX TILE ${state.maxTile || 0} · ${state.totalDamage} DAMAGE`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'ABYSS 2048', text, url: location.href });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${text} ${location.href}`);
        toast('RUN RESULT COPIED');
        return;
      }
      toast('SHARE NOT AVAILABLE');
    } catch (error) {
      if (error?.name !== 'AbortError') toast('SHARE FAILED');
    }
  }

  function showRelics() {
    els.relicList.innerHTML = '';
    const upgrades = Object.entries(state.tileUpgrades).filter(([, level]) => level > 0).sort((a, b) => Number(a[0]) - Number(b[0]));
    if (upgrades.length) {
      upgrades.forEach(([value, level]) => {
        const item = document.createElement('div'); item.className = 'relic-item number-upgrade-item';
        item.innerHTML = `<b>NUMBER ${value} · LV ${level}</b><span>合体生成ダメージ ${100 + level * 25}%</span>`;
        els.relicList.appendChild(item);
      });
    }
    if (!state.relics.length) {
      const empty = document.createElement('div'); empty.className = 'relic-item';
      empty.innerHTML = '<b>NO RELICS</b><span>エリートを倒すと3択から獲得できます。</span>';
      els.relicList.appendChild(empty);
    }
    state.relics.forEach(r => {
      const item = document.createElement('div'); item.className = 'relic-item';
      item.innerHTML = `<b>${r.name}</b><span>${r.rarity.toUpperCase()} · ${r.desc}</span>`;
      els.relicList.appendChild(item);
    });
    els.relicDialog.showModal();
  }

  let pointerStart = null;
  els.board.addEventListener('pointerdown', e => {
    if (state.screen !== 'combat' || state.locked) return;
    pointerStart = { x: e.clientX, y: e.clientY };
    els.board.setPointerCapture?.(e.pointerId);
  });
  els.board.addEventListener('pointerup', e => {
    if (!pointerStart) return;
    const dx = e.clientX - pointerStart.x, dy = e.clientY - pointerStart.y; pointerStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) doMove(dx > 0 ? 'right' : 'left');
    else doMove(dy > 0 ? 'down' : 'up');
  });
  els.board.addEventListener('contextmenu', e => e.preventDefault());

  document.addEventListener('keydown', e => {
    const map = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
    if (map[e.key] && state.screen === 'combat') { e.preventDefault(); doMove(map[e.key]); }
  });

  $('#startBtn').addEventListener('click', startRun);
  $('#restartBtn').addEventListener('click', startRun);
  els.shareRun.addEventListener('click', shareRun);
  $('#relicShelfBtn').addEventListener('click', showRelics);
  $('#closeRelicDialog').addEventListener('click', () => els.relicDialog.close());

  renderCareer();
  resetRun();
})();
