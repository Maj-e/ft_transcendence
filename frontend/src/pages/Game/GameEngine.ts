/**
 * GameEngine.ts — Self-contained turn-based game engine.
 *
 * Faithfully implements ALL rules from game-logic/:
 *   • d20 combat (nat 1 = miss, nat 20 = crit, damage = d6 + stat_mod)
 *   • Manhattan distance for movement/range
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
  Weapon,
  getArmorClass,
  getInitiative,
  getMovement,
  getMeleeAttack,
  getRangedAttack,
  getMagicAttack,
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
  ITEMS,
  getClassTalents,
} from './gameData';

/* ──────────────────────────────────────────────
 * Dice helpers
 * ────────────────────────────────────────────── */

function d20(): number {
  return Math.floor(Math.random() * 20) + 1;
}

/** Return the flat attack-skill bonus granted by the equipped weapon (0 if none). */
function weaponBonus(weapon: Weapon | null, skill: string): number {
  return weapon?.bonus?.[skill] ?? 0;
}

function d6(): number {
  return Math.floor(Math.random() * 6) + 1;
}

/** Manhattan (taxicab) distance — |dx|+|dy|. Used for movement. */
export function manhattan(a: Position, b: Position): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/** Chebyshev (chessboard) distance — max(|dx|, |dy|). Used for melee attack range. */
export function chebyshev(a: Position, b: Position): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

/* ──────────────────────────────────────────────
 * AI balancing — shop costs & loadout picker
 *
 * AI enemies get a limited, balanced loadout instead of every
 * class talent/spell. Costs mirror backend catalog data.
 * ────────────────────────────────────────────── */

const AI_TALENT_SHOP_COST: Record<string, number> = {
  // Fighter
  fighter_power_strike: 6, fighter_defender: 6, fighter_toughness: 6,
  fighter_veteran_training: 12, fighter_iron_body: 24, fighter_champion: 40,
  fighter_whirlwind_attack: 12, fighter_shield_bash: 8, fighter_battle_cry: 14,
  fighter_parry: 10, fighter_second_wind: 8, fighter_rallying_shout: 16, fighter_counter_attack: 28,
  // Mage
  mage_spell_focus: 6, mage_mana_boost: 6, mage_arcane_resistance: 6,
  mage_focused_mind: 12, mage_arcane_mastery: 28, mage_grand_archmage: 45,
  mage_mana_shield: 18, mage_spell_echo: 34,
  // Rogue
  rogue_backstab: 6, rogue_evasion: 6, rogue_agility: 6,
  rogue_shadow_training: 12, rogue_master_thief: 25, rogue_assassin: 42,
  rogue_stunning_arrow: 10, rogue_shadow_step: 16, rogue_poison_dagger: 10,
  rogue_dodge: 10, rogue_dual_strike: 26, rogue_killing_blow: 38,
  // Ranger
  ranger_marksman: 6, ranger_scout: 6, ranger_hardiness: 5,
  ranger_ranger_training: 12, ranger_eagle_eye: 25, ranger_master_ranger: 42,
  ranger_multi_shot: 12, ranger_trap_master: 12, ranger_camouflage: 14,
  ranger_precise_shot: 20, ranger_volley: 30,
  // Barbarian
  barbarian_rage: 6, barbarian_toughness: 6, barbarian_resilience: 6,
  barbarian_battle_hardened: 12, barbarian_savage_warrior: 26, barbarian_warlord: 42,
  barbarian_earth_shatter: 12, barbarian_berserk: 14, barbarian_frenzy: 8,
  barbarian_war_cry: 15, barbarian_iron_skin: 12, barbarian_rampage: 18, barbarian_titan_strike: 32,
};

const AI_SPELL_SHOP_COST: Record<string, number> = {
  magic_missile: 5, healing_word: 4, mage_armor: 7, heal: 9,
  lightning_bolt: 11, frost_bolt: 12, blindness: 13, tig: 15,
  segfault: 17, memory_leak: 18, mirror_image: 18, silence: 20,
  fireball: 23, chain_lightning: 26, fork_bomb: 29, teleport: 32,
};

const AI_MAX_COST = 25;
const AI_PASSIVE_COUNT = 2;
const AI_ACTIVE_COUNT = 2;
const AI_SPELL_COUNT = 4;

/** Shuffle array in-place (Fisher-Yates) and return it. */
function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Pick a balanced AI talent loadout for a class. */
function pickAITalents(classType: CharacterClass): string[] {
  const all = getClassTalents(classType);
  const passives = shuffle(
    all.filter(id => TALENTS[id]?.type === 'passive' && (AI_TALENT_SHOP_COST[id] ?? 99) <= AI_MAX_COST),
  );
  const actives = shuffle(
    all.filter(id => TALENTS[id]?.type === 'active' && (AI_TALENT_SHOP_COST[id] ?? 99) <= AI_MAX_COST),
  );
  return [
    ...passives.slice(0, AI_PASSIVE_COUNT),
    ...actives.slice(0, AI_ACTIVE_COUNT),
  ];
}

/** Pick a balanced AI spell loadout for mage. */
function pickAISpells(): string[] {
  const affordable = shuffle(
    MAGE_SPELLS.filter(id => (AI_SPELL_SHOP_COST[id] ?? 99) < AI_MAX_COST),
  );
  return affordable.slice(0, AI_SPELL_COUNT);
}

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

  /* AI gets a limited, balanced loadout; human players get all
     class defaults (overridden later by charData from DB). */
  const talents  = isAI ? pickAITalents(classType) : getClassTalents(classType);
  const spells   = isAI
    ? (classType === 'mage' ? pickAISpells() : [])
    : (classType === 'mage' ? [...MAGE_SPELLS] : []);
  const inventory = isAI ? [def.defaultWeapons[0]] : [...def.defaultWeapons];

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
    inventory,
    talents,
    buffs: [],
    hasMoved: false,
    hasCommitted: false,
    alive: true,

    magicPoints: classType === 'mage' ? 10 : 0,
    maxMagicPoints: classType === 'mage' ? 10 : 0,
    spells,
    cooldowns: {},
    talentPoints: 0,
    maxTalentPoints: 0,
    armor: 0,
    teamId: null,
    equippedPotion: null,
  };

  /* Apply passive talents to stats. */
  applyTalents(base);
  recomputeDerived(base);

  return base;
}

/* ──────────────────────────────────────────────
 * Stat helpers
 * ────────────────────────────────────────────── */

/**
 * Sync currentHP after maxHP changes (won't reduce currentHP below 1).
 * Does NOT recalculate maxHP — that is set by rebuildStats + applyTalents.
 */
function recomputeDerived(p: GamePlayer): void {
  p.currentHP = Math.min(p.currentHP, p.maxHP);
  p.currentHP = Math.max(1, p.currentHP);
}

/** Re-apply passive talent effects. Call after resetting base stats. */
function applyTalents(p: GamePlayer): void {
  /* Same caps as the HeroDetails display — prevents all-passive-at-once stacking. */
  const CAPS: Record<string, number> = {
    str: 10, dex: 10, con: 10, int: 10,
    melee: 5, ranged: 5, magic: 5,
  };

  for (const tid of p.talents) {
    const t = TALENTS[tid];
    if (!t || t.type === 'active') continue; // skip active talents — only passive stats
    for (const [stat, val] of Object.entries(t.effects)) {
      if (typeof val !== 'number') continue; // skip nested objects (buff/debuff defs)
      if (stat === 'maxMagicPoints') {
        p.maxMagicPoints += val;
        p.magicPoints = Math.min(p.magicPoints + val, p.maxMagicPoints);
        continue;
      }
      /* hp → maxHP + currentHP */
      if (stat === 'hp') {
        p.maxHP += val;
        p.currentHP = Math.min(p.currentHP + val, p.maxHP);
        continue;
      }
      const rec = p as unknown as Record<string, number>;
      rec[stat] = (rec[stat] ?? 0) + val;
      if (stat in CAPS) rec[stat] = Math.min(rec[stat], CAPS[stat]);
    }
  }
}

/** Apply passive item effects from inventory. */
function applyItems(p: GamePlayer): void {
  /* No stat caps for items — they're purchased/equipped gear. */
  for (const itemId of p.inventory) {
    const item = ITEMS[itemId];
    if (!item || item.type !== 'passive') continue; // only passive equipment bonuses
    for (const [stat, val] of Object.entries(item.effect)) {
      if (typeof val !== 'number') continue;
      /* magicPointsRecoveredPerTurn is special — stored separately, not a direct stat. */
      if (stat === 'magicPointsRecoveredPerTurn') {
        // Will be handled in nextTurn() MP regen logic
        continue;
      }
      /* hp → maxHP + currentHP */
      if (stat === 'hp') {
        p.maxHP += val;
        p.currentHP = Math.min(p.currentHP + val, p.maxHP);
        continue;
      }
      /* maxMagicPoints (rare on items, but support it) */
      if (stat === 'maxMagicPoints') {
        p.maxMagicPoints += val;
        p.magicPoints = Math.min(p.magicPoints + val, p.maxMagicPoints);
        continue;
      }
      /* All other stats (armor, movement, str, dex, etc.) */
      const rec = p as unknown as Record<string, number>;
      rec[stat] = (rec[stat] ?? 0) + val;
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
  const def = p.charBase ?? CLASS_DEFS[p.classType];
  p.str = def.str;
  p.dex = def.dex;
  p.con = def.con;
  p.int = def.int;
  p.melee = def.melee;
  p.ranged = def.ranged;
  p.magic = def.magic;
  p.armor = 0;

  /* Base maxHP from constitution — talents/buffs add on top. */
  p.maxHP = 15 + p.con * 2;

  applyTalents(p);   // adds hp, con bonuses → maxHP grows
  applyItems(p);     // adds item bonuses (armor, hp, movement, etc.)
  applyBuffs(p);     // adds temporary buffs

  /* Recompute maxHP accounting for con changes from talents/buffs/items. */
  p.maxHP = 15 + p.con * 2;
  /* Re-add direct hp bonuses from passive talents. */
  for (const tid of p.talents) {
    const t = TALENTS[tid];
    if (!t || t.type === 'active') continue;
    const hpVal = (t.effects as Record<string, unknown>).hp;
    if (typeof hpVal === 'number') p.maxHP += hpVal;
  }
  /* Re-add direct hp bonuses from passive items. */
  for (const itemId of p.inventory) {
    const item = ITEMS[itemId];
    if (!item || item.type !== 'passive') continue;
    const hpVal = item.effect.hp;
    if (typeof hpVal === 'number') p.maxHP += hpVal;
  }

  recomputeDerived(p); // clamp currentHP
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

  addPlayer(
    name: string,
    classType: CharacterClass,
    isAI: boolean,
    charData?: import('./ClassSelect').CharacterData,
  ): GamePlayer {
    const pos = this.findSpawnPosition(isAI);
    const player = createPlayer(name, classType, pos, isAI);

    if (charData) {
      /* ── When charData is provided, DB is authoritative.
       *   createPlayer filled class defaults for AI use; we now replace
       *   everything with the character's actual DB state so that only
       *   purchased/unlocked items appear in the game session. ── */

      /* ── Base stats: store as charBase so rebuildStats uses them every turn ── */
      player.charBase = {
        str:    charData.str,
        dex:    charData.dex,
        con:    charData.con,
        int:    charData.int,
        melee:  charData.melee,
        ranged: charData.ranged,
        magic:  charData.magic,
      };

      /* ── Talents: passive are always active once unlocked.
       *   Active ones use equippedTalents (slotted) if any,
       *   otherwise all owned active talents. ── */
      const passiveTalents = charData.talents.filter(id => TALENTS[id]?.type === 'passive');
      const activeEquipped = charData.equippedTalents.length > 0
        ? charData.equippedTalents
        : charData.talents.filter(id => TALENTS[id]?.type === 'active');
      player.talents = [...new Set([...passiveTalents, ...activeEquipped])];

      /* ── Spells: normalize backend IDs (mage_fireball → fireball) to
       *   match frontend SPELLS keys, then pick equipped > owned > defaults ── */
      const normalizeSpellId = (id: string): string => {
        if (SPELLS[id]) return id;                       // already a valid frontend ID
        const stripped = id.replace(/^mage_/, '');       // mage_fireball → fireball
        if (SPELLS[stripped]) return stripped;
        return id;                                        // unknown — keep as-is
      };
      if (charData.equippedSpells.length > 0) {
        player.spells = charData.equippedSpells.map(normalizeSpellId);
      } else if (charData.spells.length > 0) {
        player.spells = charData.spells.map(normalizeSpellId);
      }
      /* else: keep createPlayer defaults (all mage spells for mage, [] others) */

      /* ── Inventory: DB only (no class-default weapons injected) ── */
      player.inventory = [...charData.inventory];

      /* ── Equipped weapon (or class default as fallback) ── */
      const equippedId = charData.equippedWeapons?.[0];
      if (equippedId && WEAPONS[equippedId]) {
        player.weapon = WEAPONS[equippedId];
        if (!player.inventory.includes(equippedId)) player.inventory.push(equippedId);
      }

      /* ── Rebuild stats from DB base + active talents + recompute HP ── */
      rebuildStats(player);

      /* Start the session at full HP (rebuildStats already computed the
       * correct maxHP from charBase con + passive talent hp/con bonuses). */
      player.currentHP = player.maxHP;

      /* ── Movement: base formula + dex bonus from talents ── */
      player.movement = 6 + (player.dex - 5);

      /* ── Magic / talent resource pools ── */
      if (charData.magicPoints > 0) {
        player.maxMagicPoints = charData.magicPoints;
        player.magicPoints    = charData.magicPoints;
      }
      if (charData.talentPoints > 0) {
        player.talentPoints    = charData.talentPoints;
        player.maxTalentPoints = charData.talentPoints;
      }

      /* ── Equipped potion: resolve string ID to full item object ── */
      if (charData.equippedPotion && ITEMS[charData.equippedPotion]) {
        const item = ITEMS[charData.equippedPotion];
        player.equippedPotion = {
          id: charData.equippedPotion,
          name: item.name,
          category: item.category,
          type: item.type,
          uses: item.uses ?? 1,
          cost: item.cost ?? 0,
          effect: item.effect,
          description: item.description,
        };
      }
    }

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

  /** All cells within weapon range (Chebyshev for melee, Manhattan for ranged/magic). */
  getAttackRange(playerId: string): Position[] {
    const p = this.state.players.find((pl) => pl.id === playerId);
    if (!p || !p.alive || !p.weapon || p.hasCommitted || p.alreadyAttacked) return [];
    const moveCount = (p as any).moveCount ?? 0;
    if (moveCount >= 2) return []; // Both actions used for movement
    const range = p.weapon.range;
    const isMelee = p.weapon.attack_skill === 'melee';
    const distFn = isMelee ? chebyshev : manhattan;
    const result: Position[] = [];
    for (let x = 0; x < this.gridSize; x++) {
      for (let y = 0; y < this.gridSize; y++) {
        if (x === p.position.x && y === p.position.y) continue;
        if (distFn(p.position, { x, y }) <= range) {
          result.push({ x, y });
        }
      }
    }
    return result;
  }

  /** Enemy players within weapon range (Chebyshev for melee, Manhattan for ranged/magic). */
  getValidTargets(playerId: string): GamePlayer[] {
    const p = this.state.players.find((pl) => pl.id === playerId);
    if (!p || !p.alive || !p.weapon || p.hasCommitted || p.alreadyAttacked) return [];
    const moveCount = (p as any).moveCount ?? 0;
    if (moveCount >= 2) return []; // Both actions used for movement
    const range = p.weapon.range;
    const isMelee = p.weapon.attack_skill === 'melee';
    const distFn = isMelee ? chebyshev : manhattan;
    return this.state.players.filter(
      (t) => t.alive && t.id !== playerId && t.isAI !== p.isAI && distFn(p.position, t.position) <= range,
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

    /* Range check (Chebyshev for melee, Manhattan for ranged/magic). */
    const isMelee = attacker.weapon.attack_skill === 'melee';
    const distFn = isMelee ? chebyshev : manhattan;
    const dist = distFn(attacker.position, target.position);
    if (dist > attacker.weapon.range) return null;

    /* Resolve attack skill modifier (base stats + talent bonuses + weapon bonus). */
    let attackMod = 0;
    switch (attacker.weapon.attack_skill) {
      case 'melee':  attackMod = getMeleeAttack(attacker)  + weaponBonus(attacker.weapon, 'melee');  break;
      case 'ranged': attackMod = getRangedAttack(attacker) + weaponBonus(attacker.weapon, 'ranged'); break;
      case 'magic':  attackMod = getMagicAttack(attacker)  + weaponBonus(attacker.weapon, 'magic');  break;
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

      /* Tick cooldowns for ALL players at end of each full round (matches backend). */
      for (const p of alive) {
        for (const key of Object.keys(p.cooldowns)) {
          p.cooldowns[key] = Math.max(0, p.cooldowns[key] - 1);
          if (p.cooldowns[key] === 0) delete p.cooldowns[key];
        }
      }
    }

    /* Prepare the next player's turn. */
    const next = this.getCurrentPlayer();
    if (next) {
      /* Berserk bleed: lose HP before buff tick-down */
      const berserkBuff = next.buffs.find((b) => b.id === 'berserk_bleed');
      if (berserkBuff) {
        const berserkTalent = TALENTS['barbarian_berserk'];
        const hpLoss = berserkTalent?.effects?.hp_loss as number ?? 2;
        next.currentHP = Math.max(1, next.currentHP - hpLoss);
        this.log(`🩸 ${next.name} loses ${hpLoss} HP from Berserk!`, 'attack');
      }
      tickBuffs(next);
      rebuildStats(next);
      next.actionPoints = next.defaultActionPoints;
      next.alreadyAttacked = false;
      next.hasMoved = false;
      next.hasCommitted = false;
      (next as any).moveCount = 0;
      /* Recover MP per turn (base: 1 for mages, +item bonuses) */
      if (next.maxMagicPoints > 0 && next.magicPoints < next.maxMagicPoints) {
        let mpRegen = 1; // base regen for mages
        /* Add item bonuses (e.g., Wizard's Robe +2) */
        for (const itemId of next.inventory) {
          const item = ITEMS[itemId];
          if (!item || item.type !== 'passive') continue;
          const bonus = item.effect.magicPointsRecoveredPerTurn;
          if (typeof bonus === 'number') mpRegen += bonus;
        }
        next.magicPoints = Math.min(next.maxMagicPoints, next.magicPoints + mpRegen);
      }
      /* TP system removed — non-mage abilities use cooldowns only */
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
    const dist = manhattan(ai.position, target.position);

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
   * POTION USAGE
   * ────────────────────────────────────────────── */

  /**
   * Use the player's equipped potion (free action).
   * Applies HP / MP recovery and removes the potion.
   * @returns true if the potion was used successfully.
   */
  usePotion(playerId: string): boolean {
    const player = this.state.players.find((p) => p.id === playerId);
    if (!player || !player.alive) return false;
    if (!player.equippedPotion) return false;

    const potion = player.equippedPotion;
    const fx = potion.effect ?? {};

    if (fx.hp && fx.hp > 0) {
      const healed = Math.min(fx.hp, player.maxHP - player.currentHP);
      player.currentHP = Math.min(player.currentHP + fx.hp, player.maxHP);
      this.log(`🧪 ${player.name} drinks ${potion.name} → +${healed} HP (${player.currentHP}/${player.maxHP})`, 'heal');
    }
    if (fx.magicPoints && fx.magicPoints > 0) {
      const restored = Math.min(fx.magicPoints, player.maxMagicPoints - player.magicPoints);
      player.magicPoints = Math.min(player.magicPoints + fx.magicPoints, player.maxMagicPoints);
      this.log(`🧪 ${player.name} drinks ${potion.name} → +${restored} MP (${player.magicPoints}/${player.maxMagicPoints})`, 'heal');
    }

    // Consume the potion (one-time use)
    player.equippedPotion = null;
    this.emit();
    return true;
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
          if (manhattan(caster.position, target.position) > spell.range) break;
          const dmg = spell.damage ?? 0;
          target.currentHP -= dmg;
          this.log(`🔮 ${caster.name} casts ${spell.name} on ${target.name} → ${dmg} damage!`, 'attack');
          if (spell.id === 'frost_bolt') {
            this.applyBuff(target.id, 'frost_slow');
          }
          if (spell.id === 'segfault') {
            this.applyBuff(target.id, 'segfault_debuff');
          }
          if (target.currentHP <= 0) {
            target.currentHP = 0;
            target.alive = false;
            this.log(`💀 ${target.name} has been slain!`, 'kill');
            this.checkGameOver();
          }
        } else if (spell.target === 'area' && targetPos) {
          if (manhattan(caster.position, targetPos) > spell.range) break;
          const radius = spell.aoeRadius ?? 1;
          const dmg = spell.damage ?? 0;
          const hit: string[] = [];
          for (const t of this.state.players) {
            if (!t.alive || t.id === casterId) continue;
            if (manhattan(targetPos, t.position) <= radius) {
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
          if (manhattan(caster.position, targetPos) > spell.range) break;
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
          if (manhattan(caster.position, target.position) > spell.range) break;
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

  /* ──────────────────────────────────────────────
   * ACTIVE TALENT SYSTEM (mirrors talentEngine.js)
   * ────────────────────────────────────────────── */

  /**
   * Activate an active talent (non-mage abilities).
   * Does NOT end the turn — player can still act after using a talent.
   */
  activateTalent(casterId: string, talentId: string, targetId?: string, targetPos?: Position): boolean {
    const caster = this.state.players.find((pl) => pl.id === casterId);
    if (!caster || !caster.alive) return false;
    if (!this.isPlayerTurn(casterId)) return false;

    const talent = TALENTS[talentId];
    if (!talent) return false;
    if (talent.type !== 'active') return false;
    if (!caster.talents.includes(talentId)) return false;
    if ((caster.cooldowns[talentId] ?? 0) > 0) return false;

    const effects = talent.effects;

    /* Resolve targets based on talent.target */
    switch (talent.target) {
      case 'self': {
        /* Self-targeted talents: heal, buff, teleport */
        if (typeof effects.heal === 'number') {
          caster.currentHP = Math.min(caster.maxHP, caster.currentHP + effects.heal);
          this.log(`⚡ ${caster.name} uses ${talent.name} → heals ${effects.heal} HP`, 'heal');
        }
        if (effects.buff && typeof effects.buff === 'object') {
          const buff = effects.buff as Record<string, number>;
          const buffId = talentId + '_buff';
          const duration = buff.duration ?? 2;
          /* Create/refresh a dynamic buff */
          const existing = caster.buffs.find((b) => b.id === buffId);
          if (existing) {
            existing.remaining = duration;
          } else {
            caster.buffs.push({ id: buffId, remaining: duration });
          }
          /* Register the buff template dynamically if needed */
          if (!BUFFS[buffId]) {
            const effCopy: Record<string, number> = {};
            for (const [k, v] of Object.entries(buff)) {
              if (k !== 'duration' && typeof v === 'number') effCopy[k] = v;
            }
            BUFFS[buffId] = { id: buffId, name: talent.name, duration, effects: effCopy };
          }
          rebuildStats(caster);
          this.log(`⚡ ${caster.name} uses ${talent.name} → buff applied!`, 'buff');
        }
        if (typeof effects.teleport === 'number' && targetPos) {
          if (manhattan(caster.position, targetPos) > effects.teleport) break;
          if (!this.isEmptyCell(targetPos)) break;
          const from = { ...caster.position };
          caster.position = { ...targetPos };
          this.log(`⚡ ${caster.name} uses ${talent.name}: teleports from (${from.x},${from.y}) to (${targetPos.x},${targetPos.y})`, 'move');
        }
        if (typeof effects.stealth === 'number') {
          const buffId = talentId + '_buff';
          const duration = 2;
          const existing = caster.buffs.find((b) => b.id === buffId);
          if (existing) {
            existing.remaining = duration;
          } else {
            caster.buffs.push({ id: buffId, remaining: duration });
          }
          if (!BUFFS[buffId]) {
            BUFFS[buffId] = { id: buffId, name: talent.name, duration, effects: { dex: 2 } };
          }
          rebuildStats(caster);
          this.log(`⚡ ${caster.name} uses ${talent.name} → stealth activated!`, 'buff');
        }
        /* Berserk hp_loss: apply a bleed debuff that damages per turn */
        if (typeof effects.hp_loss === 'number') {
          const bleedId = 'berserk_bleed';
          const bleedDuration = (effects.buff as Record<string, number>)?.duration ?? 3;
          const existing = caster.buffs.find((b) => b.id === bleedId);
          if (existing) {
            existing.remaining = bleedDuration;
          } else {
            caster.buffs.push({ id: bleedId, remaining: bleedDuration });
          }
          if (!BUFFS[bleedId]) {
            BUFFS[bleedId] = { id: bleedId, name: 'Berserk Bleed', duration: bleedDuration, effects: {} };
          }
          /* Immediately take 1 tick of hp_loss */
          caster.currentHP = Math.max(1, caster.currentHP - effects.hp_loss);
          this.log(`⚡ ${caster.name} rages! Loses ${effects.hp_loss} HP per turn.`, 'attack');
        }
        break;
      }
      case 'enemy': {
        if (!targetId) return false;
        const target = this.state.players.find((pl) => pl.id === targetId);
        if (!target || !target.alive) return false;
        if (manhattan(caster.position, target.position) > (talent.range ?? 1)) return false;

        /* Melee damage */
        if (effects.meleeDamage && typeof effects.meleeDamage === 'object') {
          const md = effects.meleeDamage as Record<string, number>;
          const roll = d20();
          const attackMod = getMeleeAttack(caster) + weaponBonus(caster.weapon, 'melee');
          const total = roll + attackMod;
          const ac = getArmorClass(target);
          if (roll !== 1 && (roll === 20 || total >= ac)) {
            const dmg = (md.amount ?? 0) + d6() + Math.max(0, caster.str - 5);
            const finalDmg = roll === 20 ? dmg * 2 : Math.max(1, dmg);
            target.currentHP -= finalDmg;
            this.log(`⚡ ${caster.name} uses ${talent.name} on ${target.name} → ${finalDmg} damage!`, 'attack');
            if (target.currentHP <= 0) {
              target.currentHP = 0;
              target.alive = false;
              this.log(`💀 ${target.name} has been slain!`, 'kill');
              this.checkGameOver();
            }
          } else {
            this.log(`⚡ ${caster.name} uses ${talent.name} on ${target.name} → missed!`, 'miss');
          }
        }
        /* Ranged damage (single target) */
        if (effects.rangedDamage && typeof effects.rangedDamage === 'object') {
          const rd = effects.rangedDamage as Record<string, number>;
          const roll = d20();
          const attackMod = getRangedAttack(caster) + weaponBonus(caster.weapon, 'ranged');
          const total = roll + attackMod;
          const ac = getArmorClass(target);
          if (roll !== 1 && (roll === 20 || total >= ac)) {
            const dmg = (rd.amount ?? 0) + d6() + Math.max(0, caster.dex - 5);
            const finalDmg = roll === 20 ? dmg * 2 : Math.max(1, dmg);
            target.currentHP -= finalDmg;
            this.log(`⚡ ${caster.name} uses ${talent.name} on ${target.name} → ${finalDmg} damage!`, 'attack');
            if (target.currentHP <= 0) {
              target.currentHP = 0;
              target.alive = false;
              this.log(`💀 ${target.name} has been slain!`, 'kill');
              this.checkGameOver();
            }
          } else {
            this.log(`⚡ ${caster.name} uses ${talent.name} on ${target.name} → missed!`, 'miss');
          }
        }
        /* Debuff */
        if (effects.debuff && typeof effects.debuff === 'object') {
          const debuff = effects.debuff as Record<string, number>;
          const buffId = talentId + '_debuff';
          const duration = debuff.duration ?? 1;
          const existing = target.buffs.find((b) => b.id === buffId);
          if (existing) {
            existing.remaining = duration;
          } else {
            target.buffs.push({ id: buffId, remaining: duration });
          }
          if (!BUFFS[buffId]) {
            const effCopy: Record<string, number> = {};
            for (const [k, v] of Object.entries(debuff)) {
              if (k !== 'duration' && typeof v === 'number') effCopy[k] = v;
            }
            // Convert mov penalty to dex penalty for AC system
            if (effCopy.mov) {
              effCopy.dex = Math.floor(effCopy.mov / 2);
              delete effCopy.mov;
            }
            BUFFS[buffId] = { id: buffId, name: talent.name, duration, effects: effCopy };
          }
          rebuildStats(target);
          this.log(`⚡ ${caster.name} uses ${talent.name} on ${target.name} → debuffed!`, 'attack');
        }
        /* Poison */
        if (typeof effects.poison === 'number') {
          const buffId = talentId + '_poison';
          target.buffs.push({ id: buffId, remaining: 3 });
          if (!BUFFS[buffId]) {
            BUFFS[buffId] = { id: buffId, name: 'Poisoned', duration: 3, effects: { str: -1 } };
          }
          rebuildStats(target);
        }
        break;
      }
      case 'area': {
        /* AoE around caster (melee) or around targetPos (ranged) */
        const center = targetPos ?? caster.position;
        const range = talent.range ?? 1;
        if (targetPos && manhattan(caster.position, targetPos) > (talent.range ?? 6)) return false;
        const hit: string[] = [];
        for (const t of this.state.players) {
          if (!t.alive || t.id === casterId) continue;
          if (t.isAI === caster.isAI) continue; // skip allies
          if (manhattan(center, t.position) > range) continue;

          if (effects.meleeDamage && typeof effects.meleeDamage === 'object') {
            const md = effects.meleeDamage as Record<string, number>;
            const roll = d20();
            const attackMod = getMeleeAttack(caster) + weaponBonus(caster.weapon, 'melee');
            const total = roll + attackMod;
            const ac = getArmorClass(t);
            if (roll !== 1 && (roll === 20 || total >= ac)) {
              const dmg = (md.amount ?? 0) + d6() + Math.max(0, caster.str - 5);
              const finalDmg = roll === 20 ? dmg * 2 : Math.max(1, dmg);
              t.currentHP -= finalDmg;
              hit.push(`${t.name}(${finalDmg})`);
              if (t.currentHP <= 0) {
                t.currentHP = 0;
                t.alive = false;
                this.log(`💀 ${t.name} has been slain!`, 'kill');
              }
            }
          } else if (typeof effects.ranged_aoe === 'number') {
            const roll = d20();
            const attackMod = getRangedAttack(caster) + weaponBonus(caster.weapon, 'ranged');
            const total = roll + attackMod;
            const ac = getArmorClass(t);
            if (roll !== 1 && (roll === 20 || total >= ac)) {
              const dmg = effects.ranged_aoe + d6() + Math.max(0, caster.dex - 5);
              const finalDmg = roll === 20 ? dmg * 2 : Math.max(1, dmg);
              t.currentHP -= finalDmg;
              hit.push(`${t.name}(${finalDmg})`);
              if (t.currentHP <= 0) {
                t.currentHP = 0;
                t.alive = false;
                this.log(`💀 ${t.name} has been slain!`, 'kill');
              }
            }
          } else if (typeof effects.trap === 'number') {
            /* Trap: deals flat damage + applies slow debuff */
            const trapDmg = effects.trap + d6() + Math.max(0, caster.dex - 5);
            t.currentHP -= trapDmg;
            hit.push(`${t.name}(${trapDmg})`);
            /* Apply slow debuff */
            const debuffId = talentId + '_debuff';
            const existing = t.buffs.find((b) => b.id === debuffId);
            if (existing) {
              existing.remaining = 2;
            } else {
              t.buffs.push({ id: debuffId, remaining: 2 });
            }
            if (!BUFFS[debuffId]) {
              BUFFS[debuffId] = { id: debuffId, name: 'Trapped', duration: 2, effects: { dex: -3 } };
            }
            rebuildStats(t);
            if (t.currentHP <= 0) {
              t.currentHP = 0;
              t.alive = false;
              this.log(`💀 ${t.name} has been slain!`, 'kill');
            }
          }
        }
        this.log(`⚡ ${caster.name} uses ${talent.name}! Hits: ${hit.join(', ') || 'nobody'}`, 'attack');
        this.checkGameOver();
        break;
      }
      case 'aoe_ally': {
        /* Buff self + all allies */
        const allies = this.state.players.filter(
          (p) => p.alive && (p.id === casterId || p.isAI === caster.isAI),
        );
        if (effects.buff && typeof effects.buff === 'object') {
          const buff = effects.buff as Record<string, number>;
          const buffId = talentId + '_buff';
          const duration = buff.duration ?? 2;
          if (!BUFFS[buffId]) {
            const effCopy: Record<string, number> = {};
            for (const [k, v] of Object.entries(buff)) {
              if (k !== 'duration' && typeof v === 'number') effCopy[k] = v;
            }
            BUFFS[buffId] = { id: buffId, name: talent.name, duration, effects: effCopy };
          }
          for (const ally of allies) {
            const existing = ally.buffs.find((b) => b.id === buffId);
            if (existing) {
              existing.remaining = duration;
            } else {
              ally.buffs.push({ id: buffId, remaining: duration });
            }
            rebuildStats(ally);
          }
          this.log(`⚡ ${caster.name} uses ${talent.name} → ${allies.length} allies buffed!`, 'buff');
        }
        break;
      }
      default:
        return false;
    }

    /* Set cooldown (talents don't end turn) */
    if (talent.cooldown) caster.cooldowns[talentId] = talent.cooldown;

    this.emit();
    return true;
  }

  /**
   * Get active talents available for a player to use right now.
   * Filters by: type === 'active', not on cooldown.
   */
  getAvailableTalents(playerId: string): string[] {
    const p = this.state.players.find((pl) => pl.id === playerId);
    if (!p || !p.alive) return [];
    return p.talents.filter((tid) => {
      const t = TALENTS[tid];
      if (!t || t.type !== 'active') return false;
      if ((p.cooldowns[tid] ?? 0) > 0) return false;
      return true;
    });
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
        talents: [...p.talents],
        spells: [...p.spells],
        cooldowns: { ...p.cooldowns },
        buffs: p.buffs.map((b) => ({ ...b })),
      })),
      log: [...this.state.log],
    };
  }
}
