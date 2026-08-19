(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.AbyssRules = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function tileDamageMultiplier(level) {
    const safeLevel = Number.isFinite(level) && level > 0 ? Math.floor(level) : 0;
    return 1 + safeLevel * 0.25;
  }

  function tileUpgradePool(zone) {
    if (zone <= 1) return [4, 8, 16, 32];
    if (zone === 2) return [8, 16, 32, 64];
    return [16, 32, 64, 128];
  }

  function insightGain({ elite = false, unusedMoves = 0, routeBonus = 0, drownedBell = false } = {}) {
    const safeMoves = Math.max(0, Math.floor(unusedMoves || 0));
    let total = (elite ? 2 : 1) + safeMoves + Math.max(0, Math.floor(routeBonus || 0));
    if (drownedBell && safeMoves >= 2) total += 1;
    return total;
  }

  return { tileDamageMultiplier, tileUpgradePool, insightGain };
});
