/**
 * gameData.ts — Static game data: class definitions, weapons, talents, buffs.
 *
 * This mirrors the JSON files and class constructors from game-logic/ so the
 * frontend can operate independently (local mock) or validate server data.
 */

import {
  CharacterClass,
  Weapon,
  Talent,
  BuffTemplate,
  Spell,
} from './types';

/* ──────────────────────────────────────────────
 * 1. CHARACTER CLASS BASE STATS
 * ────────────────────────────────────────────── */

export interface ClassDefinition {
  name: string;
  classType: CharacterClass;
  description: string;
  /** Base stats before any talents/buffs. */
  str: number;
  dex: number;
  con: number;
  int: number;
  melee: number;
  ranged: number;
  magic: number;
  /** Default weapon ID assigned on creation. */
  defaultWeapon: string;
  /** Default talent ID assigned on creation. */
  defaultTalent: string;
  /** Display color for UI. */
  color: string;
  /** KayKit model filename (without path). */
  modelFile: string;
}

/**
 * The five character classes with their initial stats.
 * Values taken directly from game-logic/srcs/systems/characterClasses/*.js
 */
export const CLASS_DEFS: Record<CharacterClass, ClassDefinition> = {
  fighter: {
    name: 'Fighter',
    classType: 'fighter',
    description: 'A versatile warrior with balanced offense and defense. High strength and constitution make him tough to kill.',
    str: 7, dex: 5, con: 7, int: 4,
    melee: 2, ranged: 0, magic: 0,
    defaultWeapon: 'one_handed_sword',
    defaultTalent: 'fighter_power_strike',
    color: '#6b8cae',
    modelFile: 'Knight.glb',
  },
  ranger: {
    name: 'Ranger',
    classType: 'ranger',
    description: 'A skilled marksman who excels at ranged combat. High dexterity grants superior dodge and movement speed.',
    str: 5, dex: 7, con: 5, int: 5,
    melee: 0, ranged: 2, magic: 0,
    defaultWeapon: 'bow',
    defaultTalent: 'ranger_marksman',
    color: '#5a8a4a',
    modelFile: 'Ranger.glb',
  },
  mage: {
    name: 'Mage',
    classType: 'mage',
    description: 'A mystical spellcaster with devastating magic attacks. High intelligence but fragile in close combat.',
    str: 4, dex: 5, con: 4, int: 8,
    melee: 0, ranged: 0, magic: 2,
    defaultWeapon: 'wand',
    defaultTalent: 'mage_spell_focus',
    color: '#8a6abf',
    modelFile: 'Mage.glb',
  },
  rogue: {
    name: 'Rogue',
    classType: 'rogue',
    description: 'A swift and deadly assassin. Highest dexterity grants excellent dodge and initiative. Decent at melee and ranged.',
    str: 5, dex: 8, con: 4, int: 5,
    melee: 1, ranged: 1, magic: 0,
    defaultWeapon: 'dagger',
    defaultTalent: 'rogue_backstab',
    color: '#aa5555',
    modelFile: 'Rogue_Hooded.glb',
  },
  barbarian: {
    name: 'Barbarian',
    classType: 'barbarian',
    description: 'A ferocious berserker with the highest melee damage. Raw strength compensates for lack of finesse.',
    str: 8, dex: 5, con: 6, int: 3,
    melee: 3, ranged: 0, magic: 0,
    defaultWeapon: 'two_handed_sword',
    defaultTalent: 'barbarian_rage',
    color: '#c47a30',
    modelFile: 'Barbarian.glb',
  },
};

/* ──────────────────────────────────────────────
 * 2. WEAPONS
 * ────────────────────────────────────────────── */

/**
 * All available weapons.
 * The first three match game-logic/data/weapons.json.
 * `dagger` and `wand` are added for Rogue and Mage defaults.
 */
export const WEAPONS: Record<string, Weapon> = {
  one_handed_sword: {
    id: 'one_handed_sword',
    name: 'One-Handed Sword',
    type: 'melee',
    handedness: 'one',
    range: 1,
    attack_skill: 'melee',
    animation_key: 'attack_sword_1h',
  },
  two_handed_sword: {
    id: 'two_handed_sword',
    name: 'Two-Handed Sword',
    type: 'melee',
    handedness: 'two',
    range: 1,
    attack_skill: 'melee',
    animation_key: 'attack_sword_2h',
  },
  bow: {
    id: 'bow',
    name: 'Bow',
    type: 'ranged',
    handedness: 'two',
    range: 8,
    attack_skill: 'ranged',
    animation_key: 'attack_bow',
  },
  dagger: {
    id: 'dagger',
    name: 'Dagger',
    type: 'melee',
    handedness: 'one',
    range: 1,
    attack_skill: 'melee',
    animation_key: 'attack_dagger',
  },
  wand: {
    id: 'wand',
    name: 'Wand',
    type: 'ranged',
    handedness: 'one',
    range: 4,
    attack_skill: 'magic',
    animation_key: 'attack_magic',
  },
};

/* ──────────────────────────────────────────────
 * 3. TALENTS
 * ────────────────────────────────────────────── */

/** Permanent passive talents (one per class). From data/talents.json. */
export const TALENTS: Record<string, Talent> = {
  fighter_power_strike: {
    id: 'fighter_power_strike',
    name: 'Power Strike',
    class: 'fighter',
    type: 'passive',
    effects: { melee: 2 },
  },
  ranger_marksman: {
    id: 'ranger_marksman',
    name: 'Marksman',
    class: 'ranger',
    type: 'passive',
    effects: { ranged: 2 },
  },
  rogue_backstab: {
    id: 'rogue_backstab',
    name: 'Backstab',
    class: 'rogue',
    type: 'passive',
    effects: { melee: 2 },
  },
  mage_spell_focus: {
    id: 'mage_spell_focus',
    name: 'Spell Focus',
    class: 'mage',
    type: 'passive',
    effects: { magic: 2 },
  },
  barbarian_rage: {
    id: 'barbarian_rage',
    name: 'Rage',
    class: 'barbarian',
    type: 'passive',
    effects: { str: 2 },
  },
};

/* ──────────────────────────────────────────────
 * 4. BUFFS
 * ────────────────────────────────────────────── */

/** Temporary buffs. From data/buffs.json. */
export const BUFFS: Record<string, BuffTemplate> = {
  strength_potion: {
    id: 'strength_potion',
    name: 'Strength Potion',
    duration: 3,
    effects: { str: 2 },
  },
  haste: {
    id: 'haste',
    name: 'Haste',
    duration: 2,
    effects: { dex: 2 },
  },
  battle_focus: {
    id: 'battle_focus',
    name: 'Battle Focus',
    duration: 2,
    effects: { melee: 2 },
  },
  mage_armor_buff: {
    id: 'mage_armor_buff',
    name: 'Mage Armor',
    duration: 3,
    effects: { dex: 3 },   // +3 AC via dex (AC = 10 + dex_mod)
  },
  frost_slow: {
    id: 'frost_slow',
    name: 'Frost Slow',
    duration: 2,
    effects: { dex: -2 },  // Reduces movement via dex
  },
};

/* ──────────────────────────────────────────────
 * 5. SPELLS (from game-logic/data/spells.json)
 * ────────────────────────────────────────────── */

export const SPELLS: Record<string, Spell> = {
  magic_missile: {
    id: 'magic_missile',
    name: 'Magic Missile',
    description: 'Unerring arcane bolts that always hit. 3 damage.',
    type: 'damage',
    target: 'enemy',
    range: 6,
    damage: 3,
    apCost: 1,
    mpCost: 2,
    cooldown: 0,
  },
  fireball: {
    id: 'fireball',
    name: 'Fireball',
    description: 'Explosive blast in an area. 5 damage to all in radius 2.',
    type: 'damage',
    target: 'area',
    range: 6,
    damage: 5,
    apCost: 1,
    mpCost: 4,
    cooldown: 3,
    aoeRadius: 2,
  },
  lightning_bolt: {
    id: 'lightning_bolt',
    name: 'Lightning Bolt',
    description: 'A crackling bolt of electricity. 6 damage, long range.',
    type: 'damage',
    target: 'enemy',
    range: 8,
    damage: 6,
    apCost: 1,
    mpCost: 3,
    cooldown: 2,
  },
  frost_bolt: {
    id: 'frost_bolt',
    name: 'Frost Bolt',
    description: 'Icy projectile. 4 damage and slows target movement by 2.',
    type: 'damage',
    target: 'enemy',
    range: 6,
    damage: 4,
    apCost: 1,
    mpCost: 2,
    cooldown: 1,
  },
  heal: {
    id: 'heal',
    name: 'Heal',
    description: 'Restore 10 HP to yourself.',
    type: 'heal',
    target: 'self',
    range: 0,
    healing: 10,
    apCost: 1,
    mpCost: 3,
    cooldown: 2,
  },
  mage_armor: {
    id: 'mage_armor',
    name: 'Mage Armor',
    description: 'Arcane shield grants +3 AC for 3 turns.',
    type: 'buff',
    target: 'self',
    range: 0,
    buffId: 'mage_armor_buff',
    apCost: 1,
    mpCost: 2,
    cooldown: 4,
  },
  teleport: {
    id: 'teleport',
    name: 'Teleport',
    description: 'Instantly move to any empty cell within range 6.',
    type: 'utility',
    target: 'self',
    range: 6,
    apCost: 1,
    mpCost: 3,
    cooldown: 3,
  },
};

/** Mage default spell list. */
export const MAGE_SPELLS = ['magic_missile', 'fireball', 'lightning_bolt', 'frost_bolt', 'heal', 'mage_armor', 'teleport'];

/* ──────────────────────────────────────────────
 * 6. AI ENEMY PRESETS
 * ────────────────────────────────────────────── */

export interface AIPreset {
  name: string;
  classType: CharacterClass;
}

/** Themed enemy names for single-player testing. */
export const AI_PRESETS: AIPreset[] = [
  { name: 'Goblin Scout', classType: 'rogue' },
  { name: 'Dark Knight', classType: 'fighter' },
  { name: 'Orc Berserker', classType: 'barbarian' },
  { name: 'Shadow Mage', classType: 'mage' },
  { name: 'Forest Stalker', classType: 'ranger' },
  { name: 'Skeleton Warrior', classType: 'fighter' },
  { name: 'Bandit Archer', classType: 'ranger' },
  { name: 'Cave Troll', classType: 'barbarian' },
];
