/**
 * types.ts — All TypeScript types, interfaces, and theme constants for the game.
 *
 * This file is the single source of truth for all data shapes used across
 * the Game frontend. It mirrors the structures defined in game-logic/ but
 * adapted for React/frontend consumption (flat objects, no class instances).
 */

/* ──────────────────────────────────────────────
 * 1. BASIC TYPES
 * ────────────────────────────────────────────── */

/** Board position (matches game-logic's {x, y}). */
export interface Position {
  x: number;
  y: number;
}

/** The five playable character classes (matches game-logic class switches). */
export type CharacterClass = 'fighter' | 'ranger' | 'mage' | 'rogue' | 'barbarian';

/* ──────────────────────────────────────────────
 * 2. EQUIPMENT & BUFFS
 * ────────────────────────────────────────────── */

/** Weapon definition (mirrors data/weapons.json + extra entries). */
export interface Weapon {
  id: string;
  name: string;
  type: 'melee' | 'ranged';
  handedness: 'one' | 'two';
  range: number;
  attack_skill: 'melee' | 'ranged' | 'magic';
  animation_key: string;
  /** Flat stat bonuses granted by equipping this weapon (e.g. { ranged: 3 }). */
  bonus?: Record<string, number>;
}

/** Talent definition (mirrors data/talents.json). */
export interface Talent {
  id: string;
  name: string;
  description: string;
  class: CharacterClass;
  type: 'passive' | 'active';
  effects: Record<string, number | Record<string, number>>;
  /** Target type for active talents */
  target?: 'self' | 'enemy' | 'area' | 'aoe_ally';
  /** Range in cells (Chebyshev) for active talents */
  range?: number;
  /** Cooldown in turns for active talents */
  cooldown?: number;
  /** Cost in talent-points (for equip) */
  cost?: number;
}

/** Buff template (mirrors data/buffs.json). */
export interface BuffTemplate {
  id: string;
  name: string;
  duration: number;
  effects: Record<string, number>;
}

/** Active buff on a character (runtime instance). */
export interface ActiveBuff {
  id: string;
  remaining: number;
}

/** Spell definition (mirrors data/spells.json from game-logic). */
export interface Spell {
  id: string;
  name: string;
  description: string;
  type: 'damage' | 'heal' | 'buff' | 'debuff' | 'utility';
  target: 'self' | 'ally' | 'enemy' | 'area';
  range: number;
  damage?: number;
  healing?: number;
  buffId?: string;
  apCost: number;
  mpCost: number;
  cooldown: number;
  aoeRadius?: number;
}

/* ──────────────────────────────────────────────
 * 3. PLAYER
 * ────────────────────────────────────────────── */

/**
 * Full player state — flat object with all computed values.
 * No class instances, easy to serialize and pass as React state.
 **/
export interface GamePlayer {
  id: string;
  name: string;
  position: Position;
  classType: CharacterClass;
  isAI: boolean;

  /* Action points */
  actionPoints: number;
  defaultActionPoints: number;
  alreadyAttacked: boolean;

  /* Base stats (modified by buffs/talents each turn) */
  str: number;
  dex: number;
  con: number;
  int: number;
  melee: number;
  ranged: number;
  magic: number;

  /* Hit points */
  maxHP: number;
  currentHP: number;

  /* Movement */
  movement: number;

  /* Equipment & abilities */
  weapon: Weapon | null;
  inventory: string[];  // weapon IDs the player owns
  talents: string[];
  buffs: ActiveBuff[];

  /* Turn flags (match backend hasMoved/hasCommitted) */
  hasMoved: boolean;
  hasCommitted: boolean;
  moveCount?: number;

  /* Status */
  alive: boolean;

  /* Team (multiplayer teams mode) */
  teamId: string | null;

  /* Magic system */
  magicPoints: number;
  maxMagicPoints: number;
  spells: string[];
  cooldowns: Record<string, number>;

  /* Talent points (non-mage classes) */
  talentPoints: number;
  maxTalentPoints: number;

  /* Armor bonus (from talents/buffs) */
  armor: number;

  /** Talent/item stat bonuses from the backend (bonuses.str, bonuses.magic, etc.) */
  bonuses?: {
    str?: number; dex?: number; int?: number; con?: number;
    melee?: number; ranged?: number; magic?: number;
    armor?: number; movement?: number; hp?: number;
    magicPoints?: number; talentPoints?: number;
  };

  /* Equipped potion (from shop/inventory) */
  equippedPotion: {
    id: string;
    name: string;
    category: string;
    type: string;
    uses: number;
    cost: number;
    effect: Record<string, number>;
    description: string;
  } | null;

  /**
   * DB base stats (str/dex/con/int/melee/ranged/magic before talent bonuses).
   * When present, rebuildStats uses these instead of the hardcoded CLASS_DEFS
   * defaults so that player stat upgrades from the progression system persist
   * through turn-start stat resets.
   */
  charBase?: {
    str: number; dex: number; con: number; int: number;
    melee: number; ranged: number; magic: number;
  };
}

/* ──────────────────────────────────────────────
 * 4. DERIVED STAT HELPERS
 * ────────────────────────────────────────────── */

export function mod(stat: number): number { return stat - 5; }
export function getArmorClass(p: GamePlayer): number { return 10 + mod(p.dex + (p.bonuses?.dex ?? 0)) + (p.armor ?? 0) + (p.bonuses?.armor ?? 0); }
export function getInitiative(p: GamePlayer): number { return mod(p.dex); }
export function getMovement(p: GamePlayer): number { return 6 + mod(p.dex) + (p.bonuses?.movement ?? 0); }
export function getMeleeAttack(p: GamePlayer): number { return p.melee + mod(p.str) + (p.bonuses?.melee ?? 0); }
export function getRangedAttack(p: GamePlayer): number { return p.ranged + mod(p.dex) + (p.bonuses?.ranged ?? 0); }
export function getMagicAttack(p: GamePlayer): number { return p.magic + mod(p.int) + (p.bonuses?.magic ?? 0); }

/** Manhattan (4-directional / taxicab) distance — used for movement. */
export function manhattan(a: Position, b: Position): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/* ──────────────────────────────────────────────
 * 5. COMBAT RESULTS
 * ────────────────────────────────────────────── */

export interface AttackResult {
  hit: boolean;
  roll: number;          // d20 result (1–20)
  attackValue: number;   // roll + attack modifier
  defenseValue: number;  // target's armorClass
  damage: number;        // damage dealt (0 if miss)
  critical: boolean;     // natural 20
  criticalMiss: boolean; // natural 1
  attackerName: string;
  targetName: string;
}

export interface MoveResult {
  success: boolean;
  reason?: string;
  path?: Position[];
}

/* ──────────────────────────────────────────────
 * 6. GAME STATE
 * ────────────────────────────────────────────── */

export type GamePhase = 'modeSelect' | 'joinType' | 'classSelect' | 'lobby' | 'initiative' | 'playing' | 'gameOver';

export type GameMode = 'local' | 'online';

export interface CombatLogEntry {
  id: number;
  turn: number;
  message: string;
  type: 'move' | 'attack' | 'damage' | 'miss' | 'kill' | 'turnEnd' | 'buff' | 'system' | 'heal';
}

export interface GameState {
  players: GamePlayer[];
  map: number[][];
  currentTurnIndex: number;   // index into alive-player list
  turnNumber: number;
  phase: 'playing' | 'gameOver';
  winner: GamePlayer | null;
  log: CombatLogEntry[];
  logIdCounter: number;
}

/* ──────────────────────────────────────────────
 * 7. THEME CONSTANTS
 * ────────────────────────────────────────────── */

export const THEME = {
  /* Page backgrounds */
  bg: '#1a0f0a',
  bgGradient: 'linear-gradient(135deg, #1a0f0a 0%, #2d1b0e 50%, #1a0f0a 100%)',

  /* Panels */
  panelBg: 'rgba(30, 20, 10, 0.94)',
  panelBorder: '#6b4e2e',
  panelShadow: '0 4px 20px rgba(0,0,0,0.6)',

  /* Text */
  gold: '#c4a35a',
  goldLight: '#e8d5a3',
  parchment: '#f5e6c4',
  textPrimary: '#e8d5a3',
  textSecondary: '#a89070',
  textMuted: '#665544',

  /* Accents */
  accent: '#8b2500',
  accentLight: '#c44020',

  /* Gameplay */
  hpGreen: '#44aa77',
  hpRed: '#cc3333',
  hpYellow: '#ccaa33',
  apGold: '#daa520',
  apEmpty: '#444',
  moveHighlight: 'rgba(0, 200, 100, 0.35)',
  attackHighlight: 'rgba(200, 50, 50, 0.35)',
  selectedHighlight: '#ffdd44',

  /* Board */
  cellLight: '#3a5a3a',
  cellDark: '#2d4a2d',
  cellBorder: '#223322',

  /* Class colors */
  classColors: {
    fighter: '#6b8cae',
    ranger: '#5a8a4a',
    mage: '#8a6abf',
    rogue: '#aa5555',
    barbarian: '#c47a30',
  } as Record<CharacterClass, string>,

  /* Team colors (multi-teams mode) */
  teamColors: {
    red: '#cc2222',
    blue: '#6688ff',
  } as Record<string, string>,
  teamGlow: {
    red: '#ff1111',
    blue: '#3366ff',
  } as Record<string, string>,
} as const;

/** Default grid size for the game board (matches backend 20×20). */
export const DEFAULT_GRID_SIZE = 20;

/** Action points per turn. */
export const DEFAULT_AP = 2;
