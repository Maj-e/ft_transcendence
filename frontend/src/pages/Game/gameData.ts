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
  /** Default weapon IDs assigned on creation. */
  defaultWeapons: string[];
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
    defaultWeapons: ['two_handed_sword', 'dagger'],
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
    defaultWeapons: ['bow', 'one_handed_sword'],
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
    defaultWeapons: ['staff', 'dagger'],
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
    defaultWeapons: ['one_handed_sword', 'dagger'],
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
    defaultWeapons: ['two_handed_axe', 'dagger'],
    defaultTalent: 'barbarian_rage',
    color: '#c47a30',
    modelFile: 'Barbarian_Large.glb',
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
  two_handed_axe: {
    id: 'two_handed_axe',
    name: 'Two-Handed Axe',
    type: 'melee',
    handedness: 'two',
    range: 1,
    attack_skill: 'melee',
    animation_key: 'attack_sword_2h',
  },
  staff: {
    id: 'staff',
    name: 'Staff',
    type: 'melee',
    handedness: 'two',
    range: 1,
    attack_skill: 'melee',
    animation_key: 'attack_sword_1h',
  },
  bow: {
    id: 'bow',
    name: 'Bow',
    type: 'ranged',
    handedness: 'two',
    range: 10,
    attack_skill: 'ranged',
    animation_key: 'attack_bow',
  },
  dagger: {
    id: 'dagger',
    name: 'Dagger',
    type: 'ranged',
    handedness: 'one',
    range: 4,
    attack_skill: 'ranged',
    animation_key: 'throw',
  },
};

/* ──────────────────────────────────────────────
 * 3. TALENTS
 * ────────────────────────────────────────────── */

/** Permanent passive talents (one per class). From data/talents.json. */
export const TALENTS: Record<string, Talent> = {
  /* ── Fighter ── */
  fighter_power_strike: {
    id: 'fighter_power_strike',
    name: 'Power Strike',
    class: 'fighter',
    type: 'passive',
    effects: { melee: 2 },
  },
  fighter_defender: {
    id: 'fighter_defender',
    name: 'Defender',
    class: 'fighter',
    type: 'passive',
    effects: { armor: 1 },
  },
  fighter_toughness: {
    id: 'fighter_toughness',
    name: 'Toughness',
    class: 'fighter',
    type: 'passive',
    effects: { hp: 5 },
  },
  fighter_whirlwind_attack: {
    id: 'fighter_whirlwind_attack',
    name: 'Whirlwind Attack',
    class: 'fighter',
    type: 'active',
    effects: { melee_aoe: 2 },
  },
  fighter_shield_bash: {
    id: 'fighter_shield_bash',
    name: 'Shield Bash',
    class: 'fighter',
    type: 'active',
    effects: { stun: 1 },
  },
  fighter_battle_cry: {
    id: 'fighter_battle_cry',
    name: 'Battle Cry',
    class: 'fighter',
    type: 'active',
    effects: { melee: 1, ranged: 1 },
  },
  fighter_parry: {
    id: 'fighter_parry',
    name: 'Parry',
    class: 'fighter',
    type: 'active',
    effects: { armor: 2 },
  },
  fighter_second_wind: {
    id: 'fighter_second_wind',
    name: 'Second Wind',
    class: 'fighter',
    type: 'active',
    effects: { heal: 5 },
  },
  /* ── Mage ── */
  mage_spell_focus: {
    id: 'mage_spell_focus',
    name: 'Spell Focus',
    class: 'mage',
    type: 'passive',
    effects: { magic: 2 },
  },
  mage_mana_boost: {
    id: 'mage_mana_boost',
    name: 'Mana Boost',
    class: 'mage',
    type: 'passive',
    effects: { mana: 3 },
  },
  mage_arcane_resistance: {
    id: 'mage_arcane_resistance',
    name: 'Arcane Resistance',
    class: 'mage',
    type: 'passive',
    effects: { armor: 1 },
  },
  /* ── Rogue ── */
  rogue_backstab: {
    id: 'rogue_backstab',
    name: 'Backstab',
    class: 'rogue',
    type: 'passive',
    effects: { melee: 2 },
  },
  rogue_evasion: {
    id: 'rogue_evasion',
    name: 'Evasion',
    class: 'rogue',
    type: 'passive',
    effects: { armor: 1 },
  },
  rogue_agility: {
    id: 'rogue_agility',
    name: 'Agility',
    class: 'rogue',
    type: 'passive',
    effects: { dexterity: 1 },
  },
  /* ── Ranger ── */
  ranger_marksman: {
    id: 'ranger_marksman',
    name: 'Marksman',
    class: 'ranger',
    type: 'passive',
    effects: { ranged: 2 },
  },
  ranger_scout: {
    id: 'ranger_scout',
    name: 'Scout',
    class: 'ranger',
    type: 'passive',
    effects: { dexterity: 1 },
  },
  ranger_hardiness: {
    id: 'ranger_hardiness',
    name: 'Hardiness',
    class: 'ranger',
    type: 'passive',
    effects: { hp: 3 },
  },
  /* ── Barbarian ── */
  barbarian_rage: {
    id: 'barbarian_rage',
    name: 'Rage',
    class: 'barbarian',
    type: 'passive',
    effects: { str: 2 },
  },
  barbarian_toughness: {
    id: 'barbarian_toughness',
    name: 'Toughness',
    class: 'barbarian',
    type: 'passive',
    effects: { hp: 5 },
  },
  barbarian_resilience: {
    id: 'barbarian_resilience',
    name: 'Resilience',
    class: 'barbarian',
    type: 'passive',
    effects: { armor: 1 },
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
  /* ── Debuff templates for local/AI mode ── */
  blindness_debuff: {
    id: 'blindness_debuff',
    name: 'Blinded',
    duration: 1,
    effects: { melee: -3, ranged: -3, magic: -3 },
  },
  stun_debuff: {
    id: 'stun_debuff',
    name: 'Stunned',
    duration: 1,
    effects: { dex: -6 },
  },
  silence_debuff: {
    id: 'silence_debuff',
    name: 'Silenced',
    duration: 2,
    effects: { magic: -5 },
  },
  memory_leak_debuff: {
    id: 'memory_leak_debuff',
    name: 'Memory Leak',
    duration: 1,
    effects: { magic: -5 },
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
    mpCost: 1,
    cooldown: 1,
  },
  fireball: {
    id: 'fireball',
    name: 'Fireball',
    description: 'Explosive blast in an area. 10 damage to all in radius 1.',
    type: 'damage',
    target: 'area',
    range: 6,
    damage: 10,
    apCost: 1,
    mpCost: 5,
    cooldown: 3,
    aoeRadius: 1,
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
    cooldown: 2,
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
    cooldown: 3,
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
    mpCost: 1,
    cooldown: 2,
  },
  teleport: {
    id: 'teleport',
    name: 'Teleport',
    description: 'Instantly move to any empty cell within range 6.',
    type: 'utility',
    target: 'self',
    range: 6,
    apCost: 1,
    mpCost: 7,
    cooldown: 4,
  },
  /* ── New spells synced from backend game-logic/data/spells.json ── */
  healing_word: {
    id: 'healing_word',
    name: 'Healing Word',
    description: 'Quick restorative chant. Restore 4 HP.',
    type: 'heal',
    target: 'self',
    range: 0,
    healing: 4,
    apCost: 1,
    mpCost: 1,
    cooldown: 1,
  },
  blindness: {
    id: 'blindness',
    name: 'Blindness',
    description: 'Blind the target for 1 turn, reducing accuracy.',
    type: 'debuff',
    target: 'enemy',
    range: 5,
    apCost: 1,
    mpCost: 3,
    cooldown: 3,
  },
  tig: {
    id: 'tig',
    name: 'Tig',
    description: 'Stun the target for 1 turn. They cannot act.',
    type: 'debuff',
    target: 'enemy',
    range: 4,
    apCost: 1,
    mpCost: 2,
    cooldown: 3,
  },
  segfault: {
    id: 'segfault',
    name: 'Segfault',
    description: 'Deal 4 damage and disable enemy abilities for 1 turn.',
    type: 'damage',
    target: 'enemy',
    range: 5,
    damage: 4,
    apCost: 1,
    mpCost: 2,
    cooldown: 2,
  },
  memory_leak: {
    id: 'memory_leak',
    name: 'Memory Leak',
    description: 'Target cannot use talents or abilities next turn.',
    type: 'debuff',
    target: 'enemy',
    range: 5,
    apCost: 1,
    mpCost: 2,
    cooldown: 3,
  },
  silence: {
    id: 'silence',
    name: 'Silence',
    description: 'Target cannot cast spells for 2 turns.',
    type: 'debuff',
    target: 'enemy',
    range: 5,
    apCost: 1,
    mpCost: 3,
    cooldown: 3,
  },
  chain_lightning: {
    id: 'chain_lightning',
    name: 'Chain Lightning',
    description: 'Arcs between foes. 4 damage to up to 3 enemies.',
    type: 'damage',
    target: 'area',
    range: 6,
    damage: 4,
    apCost: 2,
    mpCost: 5,
    cooldown: 4,
    aoeRadius: 3,
  },
  mirror_image: {
    id: 'mirror_image',
    name: 'Mirror Image',
    description: 'Create illusory copies. Next attack auto-misses.',
    type: 'buff',
    target: 'self',
    range: 0,
    apCost: 1,
    mpCost: 3,
    cooldown: 3,
  },
  fork_bomb: {
    id: 'fork_bomb',
    name: 'Fork Bomb',
    description: ':(){ :|:& };: — Deal 3 damage to ALL enemies.',
    type: 'damage',
    target: 'area',
    range: 99,
    damage: 3,
    apCost: 2,
    mpCost: 5,
    cooldown: 4,
    aoeRadius: 99, // "global" — hits all enemies regardless of position
  },
};

/** Mage default spell list — includes all 16 backend spells. */
export const MAGE_SPELLS = [
  'magic_missile', 'fireball', 'lightning_bolt', 'frost_bolt',
  'heal', 'healing_word', 'mage_armor', 'teleport',
  'blindness', 'tig', 'segfault', 'memory_leak',
  'silence', 'chain_lightning', 'mirror_image', 'fork_bomb',
];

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
