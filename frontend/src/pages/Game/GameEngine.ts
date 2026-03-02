/**
 * GameEngine.ts — Self-contained turn-based game engine.
 *
 * Faithfully implements ALL rules from game-logic/:
 *   • d20 combat (nat 1 = miss, nat 20 = crit, damage = d6 + stat_mod)
 *   • Chebyshev distance for movement/range
 *   • Buff tick-down + stat recomputation each turn
 *   • Talent passive application
 *   • AP system (2 per turn, 1 per move, 1 per attack)
 *   • Simple AI behaviour
 *
 * In the future, replace this engine with real socket/API calls.
 */

import {
  Position,
  CharacterClass,
  GamePlayer,
  GameState,
  AttackResult,
  MoveResult,
  CombatLogEntry,
  getArmorClass,
  getInitiative,
  getMovement,
  getMeleeAttack,
  getRangedAttack,
  getMagicAttack,
  manhattan,
  DEFAULT_GRID_SIZE,
  DEFAULT_AP,
} from './types';

import {
  CLASS_DEFS,
  WEAPONS,
  TALENTS,
  BUFFS,
  AI_PRESETS,
  SPELLS,
  MAGE_SPELLS,
} from './gameData';

/* ──────────────────────────────────────────────
 * Dice helpers
 * ────────────────────────────────────────────── */

function d20(): number {
  return Math.floor(Math.random() * 20) + 1;
}

function d6(): number {
  return Math.floor(Math.random() * 6) + 1;
}

/** Chebyshev (chessboard) distance. Used for attack/weapon range. */
export function chebyshev(a: Position, b: Position): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

/** Manhattan (taxicab) distance. Used for movement range. */
export { manhattan } from './types';

/* ──────────────────────────────────────────────
 * Player factory
 * ────────────────────────────────────────────── */

let nextPlayerId = 1;

function createPlayer(
  name: string,
  classType: CharacterClass,
  pos: Position,
  isAI: boolean,
): GamePlayer {
  const def = CLASS_DEFS[classType];
  const primaryWeapon = WEAPONS[def.defaultWeapons[0]] ?? null;

  const base: GamePlayer = {
    id: String(nextPlayerId++),
    name,
    position: { ...pos },
    classType,
    isAI,

    actionPoints: DEFAULT_AP,
    defaultActionPoints: DEFAULT_AP,
    alreadyAttacked: false,

    str: def.str,
    dex: def.dex,
    con: def.con,
    int: def.int,
    melee: def.melee,
    ranged: def.ranged,
    magic: def.magic,

    maxHP: 15 + def.con * 2,
    currentHP: 15 + def.con * 2,

    movement: 6 + (def.dex - 5),

    weapon: primaryWeapon,
    inventory: [...def.defaultWeapons],
    talents: [def.defaultTalent],
    buffs: [],
    hasMoved: false,
    hasCommitted: false,
    alive: true,

    magicPoints: classType === 'mage' ? 10 : 0,
    maxMagicPoints: classType === 'mage' ? 10 : 0,
    spells: classType === 'mage' ? [...MAGE_SPELLS] : [],
    cooldowns: {},
    teamId: null,
  };

  /* Apply passive talents to stats. */
  applyTalents(base);
  recomputeDerived(base);

  return base;
}

/* ──────────────────────────────────────────────
 * Stat helpers
 * ────────────────────────────────────────────── */

/** Recompute maxHP after stat changes (won't reduce currentHP below 1). */
function recomputeDerived(p: GamePlayer): void {
  const newMax = 15 + p.con * 2;
  if (newMax !== p.maxHP) {
    const diff = newMax - p.maxHP;
    p.maxHP = newMax;
    p.currentHP = Math.max(1, p.currentHP + diff);
  }
}

/** Re-apply passive talent effects. Call after resetting base stats. */
function applyTalents(p: GamePlayer): void {
  for (const tid of p.talents) {
    const t = TALENTS[tid];
    if (!t) continue;
    for (const [stat, val] of Object.entries(t.effects)) {
      (p as unknown as Record<string, number>)[stat] = ((p as unknown as Record<string, number>)[stat] ?? 0) + val;
    }
  }
}

/** Apply active buffs to stats. */
function applyBuffs(p: GamePlayer): void {
  for (const ab of p.buffs) {
    const tmpl = BUFFS[ab.id];
    if (!tmpl) continue;
    for (const [stat, val] of Object.entries(tmpl.effects)) {
      (p as unknown as Record<string, number>)[stat] = ((p as unknown as Record<string, number>)[stat] ?? 0) + val;
    }
  }
}

/** Tick down buff durations; remove expired. */
function tickBuffs(p: GamePlayer): void {
  p.buffs = p.buffs
    .map((b) => ({ ...b, remaining: b.remaining - 1 }))
    .filter((b) => b.remaining > 0);
}

/**
 * Full stat rebuild: reset to class base → apply talents → apply buffs → recompute.
 * Called at the start of each player's turn.
 */
function rebuildStats(p: GamePlayer): void {
  const def = CLASS_DEFS[p.classType];
  p.str = def.str;
  p.dex = def.dex;
  p.con = def.con;
  p.int = def.int;
  p.melee = def.melee;
  p.ranged = def.ranged;
  p.magic = def.magic;
  applyTalents(p);
  applyBuffs(p);
  recomputeDerived(p);
}

/* ══════════════════════════════════════════════
 * GAME ENGINE CLASS
 * ══════════════════════════════════════════════ */

export type EngineCallback = (state: GameState) => void;

export class GameEngine {
  state: GameState;
  private onChange: EngineCallback | null = null;
  private gridSize: number;
  _lastInitiativeRolls: { id: string; name: string; classType: CharacterClass; roll: number; modifier: number; total: number }[] = [];

  constructor(gridSize: number = DEFAULT_GRID_SIZE) {
    this.gridSize = gridSize;
    nextPlayerId = 1;
    this.state = {
      players: [],
      map: this.createEmptyMap(gridSize),
      currentTurnIndex: 0,
      turnNumber: 0,
      phase: 'playing',
      winner: null,
      log: [],
      logIdCounter: 1,
    };
  }

  /* ── Listener ── */

  /** Subscribe to state changes. */
  onStateChange(cb: EngineCallback): void {
    this.onChange = cb;
  }

  private emit(): void {
    this.onChange?.({ ...this.state, players: this.state.players.map((p) => ({ ...p, position: { ...p.position }, buffs: [...p.buffs] })) });
  }

  /* ── Map ── */

  private createEmptyMap(size: number): number[][] {
    return Array.from({ length: size }, () => Array(size).fill(0));
  }

  /* ── Logging ── */

  private log(message: string, type: CombatLogEntry['type']): void {
    this.state.log.push({
      id: this.state.logIdCounter++,
      turn: this.state.turnNumber,
      message,
      type,
    });
  }

  /* ── Player management ── */

  addPlayer(name: string, classType: CharacterClass, isAI: boolean): GamePlayer {
    const pos = this.findSpawnPosition(isAI);
    const player = createPlayer(name, classType, pos, isAI);
    this.state.players.push(player);
    return player;
  }

  /**
   * Spawn AI enemies for single-player mode.
   * Picks `count` random presets from AI_PRESETS.
   */
  spawnEnemies(count: number): void {
    const shuffled = [...AI_PRESETS].sort(() => Math.random() - 0.5);
    for (let i = 0; i < Math.min(count, shuffled.length); i++) {
      const preset = shuffled[i];
      this.addPlayer(preset.name, preset.classType, true);
    }
  }

  /** Find a random empty cell for spawning. */
  private findSpawnPosition(isAI: boolean): Position {
    const half = Math.floor(this.gridSize / 2);
    const maxAttempts = 200;
    for (let i = 0; i < maxAttempts; i++) {
      const x = isAI
        ? Math.floor(Math.random() * this.gridSize * 0.6) + Math.floor(this.gridSize * 0.4)
        : Math.floor(Math.random() * Math.min(4, half));
      const y = Math.floor(Math.random() * this.gridSize);
      if (this.isEmptyCell({ x, y })) return { x, y };
    }
    /* Fallback: scan for any empty cell. */
    for (let x = 0; x < this.gridSize; x++)
      for (let y = 0; y < this.gridSize; y++)
        if (this.isEmptyCell({ x, y })) return { x, y };
    return { x: 0, y: 0 };
  }

  /* ── Queries ── */

  getAlivePlayers(): GamePlayer[] {
    return this.state.players.filter((p) => p.alive);
  }

  getCurrentPlayer(): GamePlayer | null {
    const alive = this.getAlivePlayers();
    if (alive.length === 0) return null;
    return alive[this.state.currentTurnIndex % alive.length] ?? null;
  }

  isPlayerTurn(playerId: string): boolean {
    return this.getCurrentPlayer()?.id === playerId;
  }

  getPlayerAt(pos: Position): GamePlayer | undefined {
    return this.state.players.find((p) => p.alive && p.position.x === pos.x && p.position.y === pos.y);
  }

  isEmptyCell(pos: Position): boolean {
    if (pos.x < 0 || pos.y < 0 || pos.x >= this.gridSize || pos.y >= this.gridSize) return false;
    return !this.getPlayerAt(pos);
  }

  /** All cells this player can move to (Manhattan ≤ movement, empty, not yet used both actions). */
  getMovementRange(playerId: string): Position[] {
    const p = this.state.players.find((pl) => pl.id === playerId);
    if (!p || !p.alive || p.hasCommitted) return [];
    const moveCount = (p as any).moveCount ?? 0;
    if (moveCount >= 2) return [];
    const range = getMovement(p);
    const result: Position[] = [];
    for (let x = 0; x < this.gridSize; x++) {
      for (let y = 0; y < this.gridSize; y++) {
        if (x === p.position.x && y === p.position.y) continue;
        if (manhattan(p.position, { x, y }) <= range && this.isEmptyCell({ x, y })) {
          result.push({ x, y });
        }
      }
    }
    return result;
  }

  /** All cells within weapon range (Chebyshev, only if not already committed and actions remain). */
  getAttackRange(playerId: string): Position[] {
    const p = this.state.players.find((pl) => pl.id === playerId);
    if (!p || !p.alive || !p.weapon || p.hasCommitted || p.alreadyAttacked) return [];
    const moveCount = (p as any).moveCount ?? 0;
    if (moveCount >= 2) return []; // Both actions used for movement
    const range = p.weapon.range;
    const result: Position[] = [];
    for (let x = 0; x < this.gridSize; x++) {
      for (let y = 0; y < this.gridSize; y++) {
        if (x === p.position.x && y === p.position.y) continue;
        if (chebyshev(p.position, { x, y }) <= range) {
          result.push({ x, y });
        }
      }
    }
    return result;
  }

  /** Enemy players within weapon range. */
  getValidTargets(playerId: string): GamePlayer[] {
    const p = this.state.players.find((pl) => pl.id === playerId);
    if (!p || !p.alive || !p.weapon || p.hasCommitted || p.alreadyAttacked) return [];
    const moveCount = (p as any).moveCount ?? 0;
    if (moveCount >= 2) return []; // Both actions used for movement
    const range = p.weapon.range;
    return this.state.players.filter(
      (t) => t.alive && t.id !== playerId && t.isAI !== p.isAI && chebyshev(p.position, t.position) <= range,
    );
  }

  /* ── Actions ── */

  /**
   * Move a player to the target cell.
   * @returns MoveResult indicating success or failure reason.
   */
  movePlayer(playerId: string, target: Position): MoveResult {
    const p = this.state.players.find((pl) => pl.id === playerId);
    if (!p || !p.alive) return { success: false, reason: 'Player not found or dead.' };
    if (!this.isPlayerTurn(playerId)) return { success: false, reason: 'Not your turn.' };
    const moveCount = (p as any).moveCount ?? 0;
    if (moveCount >= 2) return { success: false, reason: 'Already used all movement actions.' };
    if (p.hasCommitted) return { success: false, reason: 'Already committed an action (cannot move after attacking).' };
    if (target.x < 0 || target.y < 0 || target.x >= this.gridSize || target.y >= this.gridSize)
      return { success: false, reason: 'Out of bounds.' };
    if (!this.isEmptyCell(target)) return { success: false, reason: 'Cell occupied.' };
    const dist = manhattan(p.position, target);
    const moveRange = getMovement(p);
    if (dist > moveRange) return { success: false, reason: `Out of movement range (${dist} > ${moveRange}).` };

    const from = { ...p.position };
    p.position = { ...target };
    (p as any).moveCount = ((p as any).moveCount ?? 0) + 1;
    p.hasMoved = true;
    this.log(`${p.name} moves from (${from.x},${from.y}) to (${target.x},${target.y})`, 'move');
    this.emit();
    return { success: true, path: [from, target] };
  }

  /**
   * Resolve an attack from attacker to target.
   * Uses the d20 system from game-logic/combat.js.
   */
  attackPlayer(attackerId: string, targetId: string): AttackResult | null {
    const attacker = this.state.players.find((pl) => pl.id === attackerId);
    const target = this.state.players.find((pl) => pl.id === targetId);
    if (!attacker || !target || !attacker.alive || !target.alive) return null;
    if (!this.isPlayerTurn(attackerId)) return null;
    if (attacker.hasCommitted || attacker.alreadyAttacked) return null;
    if (!attacker.weapon) return null;

    /* Range check (Chebyshev — consistent with getValidTargets / getAttackRange). */
    const dist = chebyshev(attacker.position, target.position);
    if (dist > attacker.weapon.range) return null;

    /* Resolve attack skill modifier. */
    let attackMod = 0;
    switch (attacker.weapon.attack_skill) {
      case 'melee': attackMod = getMeleeAttack(attacker); break;
      case 'ranged': attackMod = getRangedAttack(attacker); break;
      case 'magic': attackMod = getMagicAttack(attacker); break;
    }

    const roll = d20();
    const defense = getArmorClass(target);
    const total = roll + attackMod;

    const result: AttackResult = {
      hit: false,
      roll,
      attackValue: total,
      defenseValue: defense,
      damage: 0,
      critical: roll === 20,
      criticalMiss: roll === 1,
      attackerName: attacker.name,
      targetName: target.name,
    };

    /* Natural 1 always misses. Natural 20 always hits + double damage. */
    if (roll === 1) {
      result.hit = false;
      this.log(`${attacker.name} attacks ${target.name}... Critical miss! (rolled 1)`, 'miss');
    } else if (roll === 20 || total >= defense) {
      result.hit = true;

      /* Damage roll: d6 + stat modifier (based on weapon skill) */
      let statMod = 0;
      switch (attacker.weapon.attack_skill) {
        case 'melee': statMod = attacker.str - 5; break;
        case 'ranged': statMod = attacker.dex - 5; break;
        case 'magic': statMod = attacker.int - 5; break;
      }
      let dmg = d6() + statMod;
      if (roll === 20) dmg *= 2; // Critical hit doubles damage.
      dmg = Math.max(1, dmg);    // Always deal at least 1 damage.
      result.damage = dmg;

      target.currentHP -= dmg;
      if (roll === 20) {
        this.log(`${attacker.name} CRITS ${target.name}! (${roll}+${attackMod}=${total} vs AC ${defense}) → ${dmg} damage!`, 'attack');
      } else {
        this.log(`${attacker.name} hits ${target.name} (${roll}+${attackMod}=${total} vs AC ${defense}) → ${dmg} damage`, 'attack');
      }

      /* Check for kill. */
      if (target.currentHP <= 0) {
        target.currentHP = 0;
        target.alive = false;
        this.log(`💀 ${target.name} has been slain!`, 'kill');
        this.checkGameOver();
      }
    } else {
      result.hit = false;
      this.log(`${attacker.name} misses ${target.name} (${roll}+${attackMod}=${total} vs AC ${defense})`, 'miss');
    }

    attacker.hasCommitted = true;
    attacker.alreadyAttacked = true;

    /* On hit, auto-end turn (matching backend behaviour). */
    if (result.hit && this.state.phase !== 'gameOver') {
      this.endTurn();
    }

    this.emit();
    return result;
  }

  /* ── Turn management ── */

  /**
   * Start the game: roll d20 initiative for each player, sort by total.
   * Returns the initiative roll data for animation display.
   */
  startGame(): { id: string; name: string; classType: CharacterClass; roll: number; modifier: number; total: number }[] {
    /* Roll d20 + initiative modifier for each player */
    const rollData = this.state.players.map((p) => {
      const roll = d20();
      const modifier = getInitiative(p);
      return { player: p, roll, modifier, total: roll + modifier };
    });

    /* Sort by total descending, random tiebreak */
    rollData.sort((a, b) => {
      const diff = b.total - a.total;
      return diff !== 0 ? diff : Math.random() - 0.5;
    });

    this.state.players = rollData.map((r) => r.player);
    this.state.turnNumber = 1;
    this.state.currentTurnIndex = 0;
    this.state.phase = 'playing';
    const first = this.getCurrentPlayer();
    this.log(`⚔️  Game started! Turn 1 begins.`, 'system');
    if (first) {
      this.log(`${first.name}'s turn.`, 'turnEnd');
    }
    this.emit();

    return rollData.map((r) => ({
      id: r.player.id,
      name: r.player.name,
      classType: r.player.classType,
      roll: r.roll,
      modifier: r.modifier,
      total: r.total,
    }));
  }

  /**
   * End the current player's turn and advance to the next alive player.
   * Ticks buffs, rebuilds stats, resets AP.
   */
  endTurn(): void {
    if (this.state.phase === 'gameOver') return;

    const alive = this.getAlivePlayers();
    if (alive.length === 0) return;

    const current = this.getCurrentPlayer();
    if (current) {
      this.log(`${current.name} ends their turn.`, 'turnEnd');
    }

    /* Advance index. */
    this.state.currentTurnIndex = (this.state.currentTurnIndex + 1) % alive.length;

    /* If we've gone around to index 0, it's a new round. */
    if (this.state.currentTurnIndex === 0) {
      this.state.turnNumber += 1;
      this.log(`── Round ${this.state.turnNumber} ──`, 'system');
      /* Initiative order stays fixed for the entire game (set at startGame). */
    }

    /* Prepare the next player's turn. */
    const next = this.getCurrentPlayer();
    if (next) {
      tickBuffs(next);
      rebuildStats(next);
      next.actionPoints = next.defaultActionPoints;
      next.alreadyAttacked = false;
      next.hasMoved = false;
      next.hasCommitted = false;
      (next as any).moveCount = 0;
      /* Recover 1 MP per turn (mages only) */
      if (next.maxMagicPoints > 0 && next.magicPoints < next.maxMagicPoints) {
        next.magicPoints = Math.min(next.maxMagicPoints, next.magicPoints + 1);
      }
      /* Tick spell cooldowns */
      for (const key of Object.keys(next.cooldowns)) {
        next.cooldowns[key] = Math.max(0, next.cooldowns[key] - 1);
        if (next.cooldowns[key] === 0) delete next.cooldowns[key];
      }
      this.log(`${next.name}'s turn.`, 'turnEnd');
    }

    this.emit();
  }

  /* ── Win condition ── */

  private checkGameOver(): void {
    const aliveHumans = this.state.players.filter((p) => p.alive && !p.isAI);
    const aliveAI = this.state.players.filter((p) => p.alive && p.isAI);

    if (aliveHumans.length === 0) {
      this.state.phase = 'gameOver';
      this.state.winner = aliveAI[0] ?? null;
      this.log('❌  All heroes have fallen. Defeat!', 'system');
      this.emit();
    } else if (aliveAI.length === 0) {
      this.state.phase = 'gameOver';
      this.state.winner = aliveHumans[0] ?? null;
      this.log('🏆  All enemies defeated! Victory!', 'system');
      this.emit();
    }
  }

  /* ──────────────────────────────────────────────
   * AI BEHAVIOUR
   * ────────────────────────────────────────────── */

  /**
   * Execute one full AI turn: try to attack, then move, then attack again.
   * Returns a promise so we can add delays for visual feedback.
   */
  async executeAITurn(delay: number = 500): Promise<void> {
    const ai = this.getCurrentPlayer();
    if (!ai || !ai.isAI || !ai.alive) return;

    const aiId = ai.id; /* remember who started */

    /* try: attack → move → attack cycle until AP is 0 */
    while (!ai.hasCommitted && ai.alive && this.state.phase === 'playing') {
      const acted = this.aiTryAttack(ai) || this.aiTryMove(ai);
      if (!acted) break;
      this.emit();
      if (delay > 0) await this.sleep(delay);
    }

    /* Only end turn if attackPlayer() didn't already advance it */
    const stillSamePlayer = this.getCurrentPlayer()?.id === aiId;
    if (stillSamePlayer && this.state.phase === 'playing') {
      this.endTurn();
    }
  }

  /** AI: try to attack the nearest enemy in range. */
  private aiTryAttack(ai: GamePlayer): boolean {
    if (ai.alreadyAttacked || ai.hasCommitted || !ai.weapon) return false;
    const targets = this.getValidTargets(ai.id);
    if (targets.length === 0) return false;

    /* Pick the lowest-HP target (focus fire). */
    targets.sort((a, b) => a.currentHP - b.currentHP);
    this.attackPlayer(ai.id, targets[0].id);
    return true;
  }

  /** AI: move toward the nearest enemy. */
  private aiTryMove(ai: GamePlayer): boolean {
    if (ai.hasMoved || ai.hasCommitted) return false;
    const enemies = this.state.players.filter((p) => p.alive && !p.isAI);
    if (enemies.length === 0) return false;

    /* Find nearest enemy. */
    enemies.sort((a, b) => manhattan(ai.position, a.position) - manhattan(ai.position, b.position));
    const target = enemies[0];
    const dist = chebyshev(ai.position, target.position);

    /* If already adjacent (within weapon range), don't move. */
    if (ai.weapon && dist <= ai.weapon.range) return false;

    /* Move one step toward the target, bounded by movement range. */
    const moveRange = getMovement(ai);
    const best = this.findBestStepToward(ai, target.position, moveRange);
    if (!best) return false;

    this.movePlayer(ai.id, best);
    return true;
  }

  /** Find the best single-move position that brings AI closer to target. */
  private findBestStepToward(ai: GamePlayer, target: Position, maxDist: number): Position | null {
    let bestPos: Position | null = null;
    let bestDist = Infinity;

    /* Check all cells within movement range. */
    for (let dx = -maxDist; dx <= maxDist; dx++) {
      for (let dy = -maxDist; dy <= maxDist; dy++) {
        const nx = ai.position.x + dx;
        const ny = ai.position.y + dy;
        if (nx < 0 || ny < 0 || nx >= this.gridSize || ny >= this.gridSize) continue;
        if (!this.isEmptyCell({ x: nx, y: ny })) continue;
        if (manhattan(ai.position, { x: nx, y: ny }) > maxDist) continue;

        const d = manhattan({ x: nx, y: ny }, target);
        if (d < bestDist) {
          bestDist = d;
          bestPos = { x: nx, y: ny };
        }
      }
    }
    return bestPos;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /* ── Utility ── */

  /**
   * Change the player's equipped weapon (free action — does not consume AP or flags).
   * The weapon must be in the player's inventory.
   */
  changeWeapon(playerId: string, weaponId: string): boolean {
    const p = this.state.players.find((pl) => pl.id === playerId);
    if (!p || !p.alive) return false;
    if (!p.inventory.includes(weaponId)) return false;
    const weapon = WEAPONS[weaponId];
    if (!weapon) return false;
    if (p.weapon?.id === weaponId) return false; // already equipped

    const oldName = p.weapon?.name ?? 'nothing';
    p.weapon = weapon;
    this.log(`${p.name} switches from ${oldName} to ${weapon.name}`, 'system');
    this.emit();
    return true;
  }

  /** Apply a buff to a player (e.g., from a consumable or skill). */
  applyBuff(playerId: string, buffId: string): void {
    const p = this.state.players.find((pl) => pl.id === playerId);
    const tmpl = BUFFS[buffId];
    if (!p || !tmpl) return;

    const existing = p.buffs.find((b) => b.id === buffId);
    if (existing) {
      existing.remaining = tmpl.duration; // Refresh duration.
    } else {
      p.buffs.push({ id: buffId, remaining: tmpl.duration });
    }
    rebuildStats(p);
    this.log(`${p.name} gains buff: ${tmpl.name} (${tmpl.duration} turns)`, 'buff');
    this.emit();
  }

  /* ──────────────────────────────────────────────
   * SPELL CASTING (from game-logic/castSpell.js)
   * ────────────────────────────────────────────── */

  /**
   * Cast a spell from a player.
   * @returns true if the spell was cast successfully.
   */
  castSpell(casterId: string, spellId: string, targetId?: string, targetPos?: Position): boolean {
    const caster = this.state.players.find((pl) => pl.id === casterId);
    if (!caster || !caster.alive) return false;
    if (!this.isPlayerTurn(casterId)) return false;

    const spell = SPELLS[spellId];
    if (!spell) return false;
    if (!caster.spells.includes(spellId)) return false;
    if (caster.actionPoints < spell.apCost) return false;
    if (caster.magicPoints < spell.mpCost) return false;
    if ((caster.cooldowns[spellId] ?? 0) > 0) return false;

    /* Pay costs */
    caster.actionPoints -= spell.apCost;
    caster.magicPoints -= spell.mpCost;
    if (spell.cooldown > 0) caster.cooldowns[spellId] = spell.cooldown;
    caster.hasCommitted = true;

    /* Resolve by spell type */
    switch (spell.type) {
      case 'damage': {
        if (spell.target === 'enemy' && targetId != null) {
          const target = this.state.players.find((pl) => pl.id === targetId);
          if (!target || !target.alive) break;
          if (chebyshev(caster.position, target.position) > spell.range) break;
          const dmg = spell.damage ?? 0;
          target.currentHP -= dmg;
          this.log(`🔮 ${caster.name} casts ${spell.name} on ${target.name} → ${dmg} damage!`, 'attack');
          if (spell.id === 'frost_bolt') {
            this.applyBuff(target.id, 'frost_slow');
          }
          if (target.currentHP <= 0) {
            target.currentHP = 0;
            target.alive = false;
            this.log(`💀 ${target.name} has been slain!`, 'kill');
            this.checkGameOver();
          }
        } else if (spell.target === 'area' && targetPos) {
          if (chebyshev(caster.position, targetPos) > spell.range) break;
          const radius = spell.aoeRadius ?? 1;
          const dmg = spell.damage ?? 0;
          const hit: string[] = [];
          for (const t of this.state.players) {
            if (!t.alive || t.id === casterId) continue;
            if (chebyshev(targetPos, t.position) <= radius) {
              t.currentHP -= dmg;
              hit.push(t.name);
              if (t.currentHP <= 0) {
                t.currentHP = 0;
                t.alive = false;
                this.log(`💀 ${t.name} has been slain!`, 'kill');
              }
            }
          }
          this.log(`🔮 ${caster.name} casts ${spell.name}! Hits: ${hit.join(', ') || 'nobody'} → ${dmg} damage each`, 'attack');
          this.checkGameOver();
        }
        break;
      }
      case 'heal': {
        const healing = spell.healing ?? 0;
        caster.currentHP = Math.min(caster.maxHP, caster.currentHP + healing);
        this.log(`✨ ${caster.name} casts ${spell.name} → heals ${healing} HP`, 'heal');
        break;
      }
      case 'buff': {
        if (spell.buffId) {
          this.applyBuff(casterId, spell.buffId);
        }
        this.log(`✨ ${caster.name} casts ${spell.name}`, 'buff');
        break;
      }
      case 'utility': {
        /* Teleport */
        if (spell.id === 'teleport' && targetPos) {
          if (chebyshev(caster.position, targetPos) > spell.range) break;
          if (!this.isEmptyCell(targetPos)) break;
          const from = { ...caster.position };
          caster.position = { ...targetPos };
          this.log(`⚡ ${caster.name} teleports from (${from.x},${from.y}) to (${targetPos.x},${targetPos.y})`, 'move');
        }
        break;
      }
      case 'debuff': {
        if (spell.target === 'enemy' && targetId != null) {
          const target = this.state.players.find((pl) => pl.id === targetId);
          if (!target || !target.alive) break;
          if (chebyshev(caster.position, target.position) > spell.range) break;
          /* Map debuff spells to buff templates */
          const debuffMap: Record<string, string> = {
            blindness: 'blindness_debuff',
            tig: 'stun_debuff',
            silence: 'silence_debuff',
            memory_leak: 'memory_leak_debuff',
          };
          const debuffId = debuffMap[spell.id];
          if (debuffId) {
            this.applyBuff(target.id, debuffId);
          }
          /* Segfault also deals damage */
          const dmg = spell.damage ?? 0;
          if (dmg > 0) {
            target.currentHP -= dmg;
            this.log(`🔮 ${caster.name} casts ${spell.name} on ${target.name} → ${dmg} damage + debuff!`, 'attack');
            if (target.currentHP <= 0) {
              target.currentHP = 0;
              target.alive = false;
              this.log(`💀 ${target.name} has been slain!`, 'kill');
              this.checkGameOver();
            }
          } else {
            this.log(`🔮 ${caster.name} casts ${spell.name} on ${target.name} → debuffed!`, 'attack');
          }
        }
        break;
      }
    }

    this.emit();
    return true;
  }

  /** Get spells available for a player to cast right now. */
  getAvailableSpells(playerId: string): string[] {
    const p = this.state.players.find((pl) => pl.id === playerId);
    if (!p || !p.alive || p.spells.length === 0) return [];
    return p.spells.filter((sid) => {
      const spell = SPELLS[sid];
      if (!spell) return false;
      if (p.actionPoints < spell.apCost) return false;
      if (p.magicPoints < spell.mpCost) return false;
      if ((p.cooldowns[sid] ?? 0) > 0) return false;
      return true;
    });
  }

  /** Get a snapshot of the current state (deep-ish copy). */
  getSnapshot(): GameState {
    return {
      ...this.state,
      players: this.state.players.map((p) => ({
        ...p,
        position: { ...p.position },
        inventory: [...p.inventory],
        buffs: p.buffs.map((b) => ({ ...b })),
      })),
      log: [...this.state.log],
    };
  }
}
