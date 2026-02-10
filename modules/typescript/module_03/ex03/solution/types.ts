// Exercise 03 — types.ts (Solution)
// Complete game type definitions — mirrors shared/types.ts

// === Enums ===

export enum GamePhase {
  Lobby = "lobby",
  CharacterSelect = "character_select",
  Battle = "battle",
  GameOver = "game_over",
}

export enum DamageType {
  Physical = "physical",
  Fire = "fire",
  Ice = "ice",
  Lightning = "lightning",
  Magic = "magic",
}

export enum SpellSchool {
  Fire = "fire",
  Ice = "ice",
  Lightning = "lightning",
  Arcane = "arcane",
  Heal = "heal",
  Control = "control",
}

// === Core Types ===

export type Direction = "north" | "south" | "east" | "west";

export interface Position {
  x: number;
  y: number;
  facing: Direction;
}

// === Weapon Types ===

export type WeaponType = "melee" | "ranged";
export type Handedness = "one" | "two";

export interface Weapon {
  id: string;
  name: string;
  type: WeaponType;
  handedness: Handedness;
  range: number;
  minDamage: number;
  maxDamage: number;
  apCost: number;
}

// === Spell Types ===

export type SpellTarget = "self" | "enemy" | "ally" | "area";

export interface SpellEffect {
  damage?: { type: DamageType; amount: number };
  heal?: number;
  buff?: { name: string; duration: number };
}

export interface Spell {
  id: string;
  name: string;
  school: SpellSchool;
  costMP: number;
  costAP: number;
  cooldown: number;
  target: SpellTarget;
  description: string;
  effects: SpellEffect;
}

// === Buff Types ===

export interface Buff {
  name: string;
  duration: number;
  effect: string;
}

// === Character Types ===

export type CharacterClass = "fighter" | "mage" | "ranger" | "rogue";

export interface GamePlayer {
  id: string;
  name: string;
  characterClass: CharacterClass;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  ap: number;
  maxAp: number;
  ac: number;
  position: Position;
  isAlive: boolean;
  weapon: Weapon;
  spells: Spell[];
  buffs: Buff[];
}

// === Player Config (for creating players) ===

export interface PlayerConfig {
  name: string;
  characterClass: CharacterClass;
  hp: number;
  mp: number;
  ap: number;
  ac: number;
  position: Position;
  weapon: Weapon;
  spells?: Spell[];
}

// === Map Types ===

export interface GameMap {
  name: string;
  width: number;
  height: number;
}

// === Game State ===

export interface GameState {
  id: string;
  phase: GamePhase;
  map: GameMap;
  players: GamePlayer[];
  currentTurn: number;
  activePlayerIndex: number;
  winner: string | null;
}

// === Action Types (Discriminated Union) ===

export interface MoveAction {
  type: "move";
  playerId: string;
  targetX: number;
  targetY: number;
}

export interface AttackAction {
  type: "attack";
  playerId: string;
  targetId: string;
}

export interface CastAction {
  type: "cast";
  playerId: string;
  spellId: string;
  targetId?: string;
}

export interface EndTurnAction {
  type: "endTurn";
  playerId: string;
}

export type GameAction = MoveAction | AttackAction | CastAction | EndTurnAction;
