# Merge Roguelike — v1 Product Spec

Working title only. Final title/branding TBD.

## 1. Product Goal

A mobile-first web roguelike built on the instantly readable 2048 merge rule.

Core pitch:
> Merge equal numbers. The number created by the merge is damage. Defeat each enemy before its MOVE limit expires.

Primary goals:
- Understandable in seconds without a tutorial wall.
- 15–25 minute runs.
- Strong replayability from relic choices, route events, enemy families, and unlocks.
- Clean enough to work as a web game first, with room for later mobile/Steam versions.
- Cthulhu / cosmic-horror atmosphere without reducing number readability.

Non-goals for v1:
- No armor/defense stat.
- No elemental system.
- No combo meter.
- No character classes.
- No active skills yet.
- No permanent stat upgrades between runs.

## 2. Core Board Rules

- Board: 4×4.
- Movement/merge behavior follows classic 2048 semantics.
- Combat begins on a fresh board with two starting tiles.
- Base spawn distribution after every valid move: 2 = 90%, 4 = 10%.
- Invalid swipes do not consume a MOVE and do not spawn a tile.
- A tile can merge at most once during a single move.
- Example: [2,2,2,2] moved left becomes [4,4], not [8].
- If no legal move exists, the run ends immediately.

### Damage

Only a merge causes damage.

Examples:
- 4 + 4 → 8: deal 8 damage.
- 8 + 8 → 16: deal 16 damage.
- If one swipe creates 4 and 16, total base damage for that move is 20.
- A number merely sitting on the board deals no damage.
- Direct tile manipulation from a potion does not itself deal merge damage unless its description explicitly says otherwise.
- Overkill damage does not carry to the next enemy.

Relics may modify this rule, but the unmodified base rule always stays simple.

## 3. Enemy Combat

Each enemy presents only two mandatory numbers:
- HP
- MOVES remaining

Example:
> HP 48 — 7 MOVES

Each valid swipe consumes 1 MOVE. Resolve the board movement, all merges, all merge damage, then enemy defeat/death checks.

Win:
- Enemy HP reaches 0 or below, including on the final MOVE.

Death:
- Enemy remains alive after MOVE reaches 0.
- Or the board has no legal move.

There is no player HP in v1. Failure is immediate run death.

### Board Between Battles

Default rule: reset to a fresh board for every enemy.

Reason:
- Lets HP/MOVE balance remain readable and tunable.
- Prevents an early high-value board from snowballing the entire run.
- Makes board carry-over a meaningful high-rarity relic effect.

Enemy remaining MOVES never carry forward.

## 4. Fast-Kill Reward: INSIGHT

Killing an enemy early grants INSIGHT.

Base formula for v1:
- Normal enemy: +1 INSIGHT base + 1 per unused MOVE.
- Elite: +2 INSIGHT base + 1 per unused MOVE.
- Boss: run ends; no post-boss economy required.

Purpose:
- Rewards strong play without making survival itself dependent on score chasing.
- Creates a non-combat resource for events.

INSIGHT can be spent during events on:
- Potion acquisition.
- Relic rerolls.
- Risk/reward event choices.
- Rare event relic offers.

INSIGHT is run-only and resets on death/win.

## 5. Run Structure

Target run length: 15–25 minutes.

Baseline structure:

### Zone I
1. Normal
2. Normal
3. Event Gate / route choice
4. Normal from chosen family
5. Elite

### Zone II
6. Normal
7. Normal
8. Event Gate / route choice
9. Normal from chosen family
10. Elite

### Zone III
11. Normal
12. Event Gate / route choice
13. Normal from chosen family
14. Elite

### Finale
15. Boss

Optional dangerous branches in Event Gates can replace a normal enemy with an extra Elite. This creates runs with 3–5 relics instead of always exactly 3.

The player does not navigate a large node map in v1. Event Gates present 2–3 readable route cards. The selected route changes the enemy family and sometimes the reward profile for the next segment.

## 6. Enemy Families

Normal enemies have no special powers in v1. Their identity comes from art, HP/MOVE shape, and route family.

Family examples:

### The Drowned
- Higher HP, more MOVES.
- Encourages building larger tiles safely.

### The Whispering Cult
- Lower HP, fewer MOVES.
- Encourages early merge efficiency.

### Things Between Stars
- Wider variance in HP/MOVES.
- Used mainly in late Zone III.

Route choice should let players make a strategic decision from their relics without requiring a complicated map.

## 7. Initial Balance Targets

These are prototype targets, not final launch values. Final numbers must be tuned from actual run telemetry and playtesting.

| Tier | Enemy example | HP | MOVES | Notes |
|---|---|---:|---:|---|
| Z1-N1 | Drowned Thrall | 12 | 6 | Tutorial-soft opening |
| Z1-N2 | Shore Acolyte | 20 | 7 | Introduces early optimization |
| Z1-N3 | Deep Spawn | 28 | 7 | Route family variation |
| Z1-E | Barnacled Oracle | 48 | 8 | First special rule |
| Z2-N1 | Veiled Cultist | 40 | 7 | Mid-run baseline |
| Z2-N2 | Salt-Mouthed Hound | 56 | 8 | Higher build requirement |
| Z2-N3 | Black-Tide Witness | 72 | 8 | Route family variation |
| Z2-E | Priest of the Black Reef | 112 | 9 | Relic check |
| Z3-N1 | Starved Shoggoth | 96 | 8 | Late baseline |
| Z3-N2 | Moonless Apostle | 128 | 9 | Larger-tile emphasis |
| Z3-N3 | Unformed Thing | 160 | 9 | High pressure |
| Z3-E | Spawn of the Threshold | 256 | 10 | Strong special rule |
| Boss | The Sleeper Below | 512 | 14 | Large HP + boss rule |

Balance philosophy:
- Zone I: most new players survive while learning damage timing.
- Zone II: careless board use begins killing runs.
- Zone III: relic value and route choice matter materially.
- Boss: should be difficult without requiring a specific relic combination.

Do not scale enemies by a blind fixed multiplier. HP and MOVES must be tuned together.

## 8. Elite Rules

Only Elites and the final Boss introduce combat rule modifiers in v1.

Each Elite gets exactly one special rule, kept visible above the board.

Prototype rules:

### Barnacled Oracle
> Tiny offerings are ignored: merge results of 4 deal 0 damage.

### Priest of the Black Reef
> Profaned center: damage from merges created in the central four cells is reduced by 50%.

### Spawn of the Threshold
> Every third MOVE, a sealed tile appears in a random empty cell. It cannot merge. It disappears when the battle ends.

Elite rules must be understandable in one sentence.

## 9. Boss

v1 Boss is one large battle, not a multi-phase encounter.

### The Sleeper Below — prototype
- HP: 512
- MOVES: 14
- Special 1: merge results below 16 deal 50% damage.
- Special 2: after MOVE 8, spawn odds shift toward 2s unless modified by a relic.

Boss rule count may be 2 because it is the finale, but both rules must remain visible at all times.

## 10. Rewards

### Normal enemy
No relic drop.

On defeat:
- Gain INSIGHT.
- 30% base chance to receive a random potion if a potion slot is available.
- Present 3 distinct number-tile upgrade choices.
- Player may take exactly 1 or SKIP.
- SKIP grants +2 INSIGHT, turning immediate power into future event flexibility.

Tile upgrades are intentionally simple, run-long numeric growth separate from relics:
- A choice targets one merge-result value such as 4, 8, 16, 32, 64, or 128.
- Taking it grants +25% damage whenever that exact value is created by a merge.
- The same value can be upgraded again in later normal rewards, stacking another +25%.
- Reward pools are zone-weighted so early runs do not offer mostly unreachable values.

Prototype pools:
- Zone I: 4 / 8 / 16 / 32
- Zone II: 8 / 16 / 32 / 64
- Zone III: 16 / 32 / 64 / 128

### Elite
On defeat:
- Gain INSIGHT.
- Present 3 distinct relic choices.
- Pick exactly 1 or SKIP.
- SKIP grants +5 INSIGHT. This is intentionally a meaningful sacrifice because relics are scarce.

### Event
Event Gates combine an optional INSIGHT market with a mandatory route decision.

Prototype market:
- **Drowned Shrine — 4 INSIGHT:** gain one random potion if a slot is available. Once per Event Gate.
- **Whisper Tax — 6 INSIGHT:** guarantee that the next Elite relic offer contains at least one Rare-or-Eldritch slot. Once per Event Gate.

The player may buy neither, one, or both before choosing the route. Future event variants may add relic rerolls, high-risk extra Elite routes, and unlock-related lore choices.

## 11. Potions

v1 inventory cap: 2 potions.

Potions are active consumables, but they are deliberately simple and are not a full skill system.

Prototype pool:

1. **Tincture of Time** — Gain +1 MOVE this battle.
2. **Black Salt** — Remove every 2 tile from the board. Deals no damage.
3. **Transmutation Draught** — Double one chosen tile. Deals no damage.
4. **Clouded Mercury** — Shuffle all movable number tiles randomly.
5. **Echo Ichor** — The next merge result deals +50% damage.
6. **Fourth Eye** — The next spawned tile is guaranteed to be 4.
7. **Still Water** — Remove one selected tile of value 8 or less.
8. **Dreamer’s Drop** — Reroll the current potion reward once.

Potions should rescue or redirect a run, not replace solving the board.

## 12. Relics

Relics are run-long passive effects.

Initial rarity distribution when generating an Elite reward slot:
- Common: 65%
- Rare: 30%
- Eldritch: 5%

The exact odds can vary by Elite tier/event.

Rules:
- No duplicate relics in one run.
- Three offered relics should be distinct.
- Common relics mostly adjust numbers or probabilities.
- Rare relics change positioning, thresholds, or battle flow.
- Eldritch relics may bend a core 2048 rule and can include a drawback.
- Avoid deterministic two-relic auto-win combos in v1.

### Common relics

1. **Carved Tooth** — Merge results of 16 or higher deal +15% damage.
2. **Salt-Crusted Coin** — Merge results of 4 and 8 deal +25% damage.
3. **Watcher’s Lens** — Your first damaging merge each battle deals +40% damage.
4. **Last Candle** — Damage on your final MOVE is increased by 35%.
5. **Ivory Chip** — Base chance to spawn a 4 increases from 10% to 18%.
6. **Drowned Bell** — Killing with 2+ unused MOVES grants +1 extra INSIGHT.
7. **Old Compass** — Merges created on an outer-edge cell deal +12% damage.
8. **Ink-Stained Ledger** — Potion drop chance from normal enemies becomes 40%.
9. **Cold Iron Number** — The first time you create 32+ each battle, deal +8 bonus damage.
10. **Moth-Eaten Page** — Start each battle with a 4 guaranteed among the two starting tiles.

### Rare relics

11. **Corner Idol** — Merges created in a corner deal +50% damage.
12. **Eye of the Fourth Moon** — Base 4 spawn chance becomes 30%.
13. **Persistent Thought** — At battle end, preserve your largest tile; it replaces one normal starting tile in the next battle. No carry-over damage occurs.
14. **Hourglass Without Sand** — Once per battle, defeating an enemy on the final MOVE refunds 1 potion slot if a potion was consumed that battle.
15. **Apostate’s Geometry** — Merges created in the central four cells deal +35% damage.
16. **Graven Sequence** — Creating 8, then 16, then 32 in any order within one battle grants +25% damage for the rest of that battle.
17. **Choir of One** — If exactly one merge happens on a MOVE, that merge deals +35% damage.
18. **Pale Mutation** — When a 4 spawns naturally, 20% chance it appears as an 8 instead.

### Eldritch relics

19. **The Board Remembers** — Entire board carries between battles instead of resetting. Enemy HP +20% for the rest of the run.
20. **Black Star Arithmetic** — All merge damage ×1.6. All enemy HP ×1.35 after acquisition.
21. **Impossible Sum** — Once per battle, the first adjacent 2 and 4 that would collide are allowed to fuse into 8. This fusion deals 8 damage. Visual warning required.
22. **Name Beneath Numbers** — Starting tiles are always 4 and 4. Potion drop chance becomes 0%.
23. **The Final Equation** — Damage from 64+ merge results ×2. Damage from 8 or lower is 0.
24. **Dream Without Reset** — Preserve the two largest tiles between battles; each preserved tile begins one tier lower than it ended.

Eldritch relics require playtesting for exploit loops before launch.

## 13. Events / Route Gates

At an Event Gate, show two route cards with clear consequences.

Example:

### Left — Drowned Chapel
- Next 2 enemies: Drowned family.
- Higher HP / more MOVES.
- Potion drop chance +10% for this segment.

### Right — Whispering Archive
- Next 2 enemies: Cult family.
- Lower HP / fewer MOVES.
- +1 INSIGHT if both are defeated.

Possible event cards:
- **Forbidden Library** — Spend 6 INSIGHT to reroll one future Elite relic offer once.
- **Drowned Shrine** — Spend 4 INSIGHT for a random potion; 8 INSIGHT for two choices.
- **The Closed Door** — Fight an extra Elite now for a relic, or leave safely.
- **Whisper Tax** — Lose half current INSIGHT to guarantee a Rare-or-better slot in the next Elite reward.
- **Nameless Bargain** — Receive a powerful temporary blessing for the next 2 fights, then increase the following Elite HP by 20%.

## 14. Meta Progression

No permanent numeric stat upgrades.

Runs unlock content only:
- New relics added to the pool.
- New number-tile upgrade presentation/variants (without permanent stat power).
- New potions.
- New Elite enemies.
- New events.
- New boss variants.
- Cosmetic board/tile/background skins.
- Lore entries.

This preserves competitive fairness and keeps success based on play + run decisions.

## 15. Monetization Direction — Web v1

Monetization must not compromise the core run.

Preferred initial model:
- Free web game.
- No forced ad during a battle.
- No ad blocking a relic selection.
- Optional rewarded ad only at natural breaks, e.g. after run death for a cosmetic currency bonus, or for one non-combat unlock acceleration.
- Standard display/interstitial ads, if used, only between runs or on menu/results screens.

Do not sell direct combat power in v1.

Before integrating an ad network, review its current policies, privacy requirements, cookie/consent requirements, and domain rules.

## 16. UI / Art Direction

Theme: Cthulhu / cosmic horror.

Visual priorities:
1. Numbers and board state must remain instantly readable.
2. Horror atmosphere belongs around the board, enemy panel, route events, audio, particles, and typography accents.
3. Avoid ornate textures inside number tiles if they reduce legibility.

Suggested palette:
- Near-black / deep navy background.
- Sickly teal / sea green highlights.
- Muted bone/ivory numbers.
- Tarnished brass for rare rewards.
- Violet-black for Eldritch effects.

Primary mobile combat screen:
- Top: floor/zone + enemy portrait/name.
- Enemy HP bar and exact HP number.
- Large MOVES counter.
- One-line Elite/Boss rule when applicable.
- Center: 4×4 number board.
- Merge damage popups and enemy hit feedback.
- Bottom: up to 2 potion buttons + relic inventory shortcut.
- No permanent clutter from currencies during the core gesture area.

Required mock screens before final UI implementation:
1. Normal combat.
2. Elite combat with special-rule banner.
3. Elite relic 3-choice reward.
4. Event Gate route choice.
5. Final Boss combat.
6. Run result / unlock screen.

## 17. Telemetry Needed for Balance

For internal playtesting, log locally or in dev diagnostics:
- Enemy ID.
- Entered relic set.
- Starting spawn sequence seed (if deterministic testing is added).
- Damage per MOVE.
- Number of merges per MOVE.
- Highest tile created.
- Remaining MOVES on victory.
- Death reason: timeout vs no legal moves.
- Potion use.
- Route choice.
- Relic choice.

Key launch balance metrics:
- First-run Zone I survival should be high.
- Deaths should move from timeout-heavy early to mixed timeout/board-lock later.
- No single relic should dominate pick rate purely because it is universally best.
- Boss win rate should be challenging but not require a specific relic.

## 18. v1 Build Order

1. Exact 2048 board engine + merge damage event stream.
2. Enemy HP/MOVE combat wrapper.
3. Fresh-board transition + death conditions.
4. 3 prototype normal enemies and 1 Elite.
5. Relic engine with 6–8 relics first.
6. Potion engine with 4 potions first.
7. Event Gate route choice.
8. Full 15-battle run structure.
9. Boss.
10. Unlock system and local save.
11. UI polish / sound / mobile haptics.
12. Balance telemetry and repeated playtesting.
13. Web deployment.
14. Ads only after core retention/playability is validated.

## 19. Design Principle

Keep the base rule trivial; put complexity into what the run changes.

The player should always be able to explain a loss in one sentence:
> “I needed X damage in Y moves and I built the board badly / chose the wrong route / took the wrong relic.”

The game becomes replayable because every run changes which merges, positions, spawn odds, and risks are valuable — not because the base rules become complicated.
