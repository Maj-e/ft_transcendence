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
    range: 15,
    attack_skill: 'ranged',
    animation_key: 'attack_bow',
  },
  dagger: {
    id: 'dagger',
    name: 'Dagger',
    type: 'ranged',
    handedness: 'one',
    range: 8,
    attack_skill: 'ranged',
    animation_key: 'throw',
  },
  /* ── Premium weapons (match data/weapons.json) ── */
  long_bow: {
    id: 'long_bow',
    name: 'Long Bow',
    type: 'ranged',
    handedness: 'two',
    range: 20,
    attack_skill: 'ranged',
    animation_key: 'attack_bow',
  },
  precission_bow: {
    id: 'precission_bow',
    name: 'Precision Bow',
    type: 'ranged',
    handedness: 'two',
    range: 15,
    attack_skill: 'ranged',
    animation_key: 'attack_bow',
    bonus: { ranged: 2 },
  },
  war_hammer: {
    id: 'war_hammer',
    name: 'War Hammer',
    type: 'melee',
    handedness: 'two',
    range: 2,
    attack_skill: 'melee',
    animation_key: 'attack_sword_2h',
    bonus: { melee: 2 },
  },
  steel_longsword: {
    id: 'steel_longsword',
    name: 'Steel Longsword',
    type: 'melee',
    handedness: 'one',
    range: 1,
    attack_skill: 'melee',
    animation_key: 'attack_sword_1h',
    bonus: { melee: 1 },
  },
  shadow_blade: {
    id: 'shadow_blade',
    name: 'Shadow Blade',
    type: 'ranged',
    handedness: 'one',
    range: 10,
    attack_skill: 'ranged',
    animation_key: 'throw',
    bonus: { ranged: 2 },
  },
  battle_axe: {
    id: 'battle_axe',
    name: 'Battle Axe',
    type: 'melee',
    handedness: 'two',
    range: 2,
    attack_skill: 'melee',
    animation_key: 'attack_sword_2h',
    bonus: { melee: 2 },
  },
  arcane_staff: {
    id: 'arcane_staff',
    name: 'Arcane Staff',
    type: 'melee',
    handedness: 'two',
    range: 1,
    attack_skill: 'magic',
    animation_key: 'attack_sword_1h',
    bonus: { magic: 1 },
  },
  runic_sword: {
    id: 'runic_sword',
    name: 'Runic Sword',
    type: 'melee',
    handedness: 'one',
    range: 1,
    attack_skill: 'melee',
    animation_key: 'attack_sword_1h',
    bonus: { melee: 3 },
  },
  hunters_bow: {
    id: 'hunters_bow',
    name: "Hunter's Bow",
    type: 'ranged',
    handedness: 'two',
    range: 22,
    attack_skill: 'ranged',
    animation_key: 'attack_bow',
    bonus: { ranged: 3 },
  },
  warlord_greataxe: {
    id: 'warlord_greataxe',
    name: "Warlord's Greataxe",
    type: 'melee',
    handedness: 'two',
    range: 2,
    attack_skill: 'melee',
    animation_key: 'attack_sword_2h',
    bonus: { melee: 3 },
  },
  grand_arcane_staff: {
    id: 'grand_arcane_staff',
    name: 'Grand Arcane Staff',
    type: 'melee',
    handedness: 'two',
    range: 1,
    attack_skill: 'magic',
    animation_key: 'attack_sword_1h',
    bonus: { magic: 2 },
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
    description: 'Increase melee attack modifier by 2.',
    class: 'fighter',
    type: 'passive',
    effects: { melee: 2 },
  },
  fighter_defender: {
    id: 'fighter_defender',
    name: 'Defender',
    description: 'Increase Armor Class by 1.',
    class: 'fighter',
    type: 'passive',
    effects: { armor: 1 },
  },
  fighter_toughness: {
    id: 'fighter_toughness',
    name: 'Toughness',
    description: 'Increase maximum HP by 5.',
    class: 'fighter',
    type: 'passive',
    effects: { hp: 5 },
  },
  fighter_whirlwind_attack: {
    id: 'fighter_whirlwind_attack',
    name: 'Whirlwind Attack',
    description: 'Spinning attack dealing +2 melee damage to all adjacent enemies.',
    class: 'fighter',
    type: 'active',
    target: 'area',
    range: 1,
    cooldown: 2,
    cost: 3,
    effects: { meleeDamage: { amount: 2 } },
  },
  fighter_shield_bash: {
    id: 'fighter_shield_bash',
    name: 'Shield Bash',
    description: 'Bash an enemy, reducing their movement by 10 for 1 turn.',
    class: 'fighter',
    type: 'active',
    target: 'enemy',
    range: 1,
    cooldown: 2,
    cost: 2,
    effects: { debuff: { mov: -10, duration: 1 } },
  },
  fighter_battle_cry: {
    id: 'fighter_battle_cry',
    name: 'Battle Cry',
    description: 'Inspire allies: +1 melee and ranged for 2 turns.',
    class: 'fighter',
    type: 'active',
    target: 'aoe_ally',
    cooldown: 2,
    cost: 2,
    effects: { buff: { melee: 1, ranged: 1, duration: 2 } },
  },
  fighter_parry: {
    id: 'fighter_parry',
    name: 'Parry',
    description: 'Gain +2 Armor Class for 2 turns.',
    class: 'fighter',
    type: 'active',
    target: 'self',
    cooldown: 2,
    cost: 2,
    effects: { buff: { armor: 2, duration: 2 } },
  },
  fighter_second_wind: {
    id: 'fighter_second_wind',
    name: 'Second Wind',
    description: 'Instantly recover 5 HP.',
    class: 'fighter',
    type: 'active',
    target: 'self',
    cooldown: 2,
    cost: 3,
    effects: { heal: 5 },
  },
  /* ── Mage ── */
  mage_spell_focus: {
    id: 'mage_spell_focus',
    name: 'Spell Focus',
    description: 'Increase magic attack modifier by 2.',
    class: 'mage',
    type: 'passive',
    effects: { magic: 2 },
  },
  mage_mana_boost: {
    id: 'mage_mana_boost',
    name: 'Mana Boost',
    description: 'Increase maximum mana by 3.',
    class: 'mage',
    type: 'passive',
    effects: { maxMagicPoints: 3 },
  },
  mage_arcane_resistance: {
    id: 'mage_arcane_resistance',
    name: 'Arcane Resistance',
    description: 'Increase Armor Class by 1.',
    class: 'mage',
    type: 'passive',
    effects: { armor: 1 },
  },
  /* ── Rogue ── */
  rogue_backstab: {
    id: 'rogue_backstab',
    name: 'Backstab',
    description: 'Increase melee attack modifier by 2 from behind.',
    class: 'rogue',
    type: 'passive',
    effects: { melee: 2 },
  },
  rogue_evasion: {
    id: 'rogue_evasion',
    name: 'Evasion',
    description: 'Increase Armor Class by 1.',
    class: 'rogue',
    type: 'passive',
    effects: { armor: 1 },
  },
  rogue_agility: {
    id: 'rogue_agility',
    name: 'Agility',
    description: 'Increase Dexterity by 1.',
    class: 'rogue',
    type: 'passive',
    effects: { dex: 1 },
  },
  rogue_stunning_arrow: {
    id: 'rogue_stunning_arrow',
    name: 'Stunning Arrow',
    description: 'Fire a stunning arrow: minor damage and stun for 1 turn.',
    class: 'rogue',
    type: 'active',
    target: 'enemy',
    range: 15,
    cooldown: 2,
    cost: 2,
    effects: { rangedDamage: { amount: 1 }, debuff: { mov: -10, duration: 1 } },
  },
  rogue_shadow_step: {
    id: 'rogue_shadow_step',
    name: 'Shadow Step',
    description: 'Teleport to a visible location within range.',
    class: 'rogue',
    type: 'active',
    target: 'self',
    range: 15,
    cooldown: 3,
    cost: 6,
    effects: { teleport: 15 },
  },
  rogue_poison_dagger: {
    id: 'rogue_poison_dagger',
    name: 'Poison Dagger',
    description: 'Coat dagger with poison: +1 melee and 2 poison damage over 3 turns.',
    class: 'rogue',
    type: 'active',
    target: 'enemy',
    range: 1,
    cooldown: 2,
    cost: 3,
    effects: { meleeDamage: { amount: 1 }, poison: 2 },
  },

  /* ── Ranger ── */
  ranger_marksman: {
    id: 'ranger_marksman',
    name: 'Marksman',
    description: 'Increase ranged attack modifier by 2.',
    class: 'ranger',
    type: 'passive',
    effects: { ranged: 2 },
  },
  ranger_scout: {
    id: 'ranger_scout',
    name: 'Scout',
    description: 'Increase Dexterity by 1.',
    class: 'ranger',
    type: 'passive',
    effects: { dex: 1 },
  },
  ranger_hardiness: {
    id: 'ranger_hardiness',
    name: 'Hardiness',
    description: 'Increase maximum HP by 3.',
    class: 'ranger',
    type: 'passive',
    effects: { hp: 3 },
  },
  ranger_multi_shot: {
    id: 'ranger_multi_shot',
    name: 'Multi-Shot',
    description: 'Volley of arrows hitting all enemies in a small area, +1 ranged damage each.',
    class: 'ranger',
    type: 'active',
    target: 'area',
    range: 8,
    cooldown: 2,
    cost: 3,
    effects: { ranged_aoe: 1 },
  },
  ranger_trap_master: {
    id: 'ranger_trap_master',
    name: 'Trap Master',
    description: 'Set a trap that triggers when an enemy steps on it.',
    class: 'ranger',
    type: 'active',
    target: 'area',
    range: 5,
    cooldown: 3,
    cost: 4,
    effects: { trap: 1 },
  },
  ranger_camouflage: {
    id: 'ranger_camouflage',
    name: 'Camouflage',
    description: 'Gain stealth for 2 turns or until you attack.',
    class: 'ranger',
    type: 'active',
    target: 'self',
    cooldown: 3,
    cost: 4,
    effects: { stealth: 1 },
  },
  /* ── Barbarian ── */
  barbarian_rage: {
    id: 'barbarian_rage',
    name: 'Rage',
    description: 'Increase Strength by 2.',
    class: 'barbarian',
    type: 'passive',
    effects: { str: 2 },
  },
  barbarian_toughness: {
    id: 'barbarian_toughness',
    name: 'Toughness',
    description: 'Increase maximum HP by 5.',
    class: 'barbarian',
    type: 'passive',
    effects: { hp: 5 },
  },
  barbarian_resilience: {
    id: 'barbarian_resilience',
    name: 'Resilience',
    description: 'Increase Armor Class by 1.',
    class: 'barbarian',
    type: 'passive',
    effects: { armor: 1 },
  },
  barbarian_earth_shatter: {
    id: 'barbarian_earth_shatter',
    name: 'Earth Shatter',
    description: 'Smash the ground dealing +2 melee damage to all nearby enemies.',
    class: 'barbarian',
    type: 'active',
    target: 'area',
    range: 1,
    cooldown: 3,
    cost: 4,
    effects: { meleeDamage: { amount: 2 } },
  },
  barbarian_berserk: {
    id: 'barbarian_berserk',
    name: 'Berserk',
    description: 'Enter berserk state: +3 Strength but lose 2 HP/turn for 3 turns.',
    class: 'barbarian',
    type: 'active',
    target: 'self',
    cooldown: 3,
    cost: 5,
    effects: { buff: { str: 3, duration: 3 }, hp_loss: 2 },
  },
  barbarian_frenzy: {
    id: 'barbarian_frenzy',
    name: 'Frenzy',
    description: 'Gain +2 melee attack modifier for next attack.',
    class: 'barbarian',
    type: 'active',
    target: 'self',
    cooldown: 2,
    cost: 3,
    effects: { buff: { melee: 2, duration: 1 } },
  },
  barbarian_war_cry: {
    id: 'barbarian_war_cry',
    name: 'War Cry',
    description: 'Grant +1 Strength and +1 AC to yourself and allies for 2 turns.',
    class: 'barbarian',
    type: 'active',
    target: 'aoe_ally',
    cooldown: 3,
    cost: 4,
    effects: { buff: { str: 1, armor: 1, duration: 2 } },
  },
  barbarian_iron_skin: {
    id: 'barbarian_iron_skin',
    name: 'Iron Skin',
    description: 'Harden your skin, gaining +3 Armor Class for 2 turns.',
    class: 'barbarian',
    type: 'active',
    target: 'self',
    cooldown: 3,
    cost: 4,
    effects: { buff: { armor: 3, duration: 2 } },
  },
  /* ── Fighter (newer) ── */
  fighter_veteran_training: {
    id: 'fighter_veteran_training',
    name: 'Veteran Training',
    description: '+1 melee attack modifier and +1 Armor Class.',
    class: 'fighter',
    type: 'passive',
    effects: { melee: 1, armor: 1 },
  },
  fighter_iron_body: {
    id: 'fighter_iron_body',
    name: 'Iron Body',
    description: '+1 Constitution and +8 Max HP.',
    class: 'fighter',
    type: 'passive',
    effects: { con: 1, hp: 8 },
  },
  fighter_champion: {
    id: 'fighter_champion',
    name: 'Champion',
    description: '+2 melee attack modifier and +1 Strength.',
    class: 'fighter',
    type: 'passive',
    effects: { melee: 2, str: 1 },
  },
  fighter_rallying_shout: {
    id: 'fighter_rallying_shout',
    name: 'Rallying Shout',
    description: 'Rally your resolve, instantly recovering 8 HP.',
    class: 'fighter',
    type: 'active',
    target: 'self',
    cooldown: 3,
    cost: 5,
    effects: { heal: 8 },
  },
  fighter_counter_attack: {
    id: 'fighter_counter_attack',
    name: 'Counter Attack',
    description: 'Counter with a powerful strike dealing +3 melee damage.',
    class: 'fighter',
    type: 'active',
    target: 'enemy',
    range: 1,
    cooldown: 3,
    cost: 6,
    effects: { meleeDamage: { amount: 3 } },
  },
  /* ── Mage (newer) ── */
  mage_focused_mind: {
    id: 'mage_focused_mind',
    name: 'Focused Mind',
    description: '+1 magic attack modifier and +1 Intelligence.',
    class: 'mage',
    type: 'passive',
    effects: { magic: 1, int: 1 },
  },
  mage_arcane_mastery: {
    id: 'mage_arcane_mastery',
    name: 'Arcane Mastery',
    description: '+2 magic attack modifier and +1 Intelligence.',
    class: 'mage',
    type: 'passive',
    effects: { magic: 2, int: 1 },
  },
  mage_grand_archmage: {
    id: 'mage_grand_archmage',
    name: 'Grand Archmage',
    description: '+3 magic attack modifier and +2 Intelligence.',
    class: 'mage',
    type: 'passive',
    effects: { magic: 3, int: 2 },
  },
  mage_mana_shield: {
    id: 'mage_mana_shield',
    name: 'Mana Shield',
    description: 'Convert mana into a protective shield, +3 AC for 1 turn.',
    class: 'mage',
    type: 'active',
    target: 'self',
    cooldown: 3,
    cost: 5,
    effects: { buff: { armor: 3, duration: 1 } },
  },
  mage_spell_echo: {
    id: 'mage_spell_echo',
    name: 'Spell Echo',
    description: 'Amplify your next spell, +2 magic attack for 1 turn.',
    class: 'mage',
    type: 'active',
    target: 'self',
    cooldown: 4,
    cost: 6,
    effects: { buff: { magic: 2, duration: 1 } },
  },
  /* ── Rogue (newer) ── */
  rogue_shadow_training: {
    id: 'rogue_shadow_training',
    name: 'Shadow Training',
    description: '+1 melee attack modifier and +1 Dexterity.',
    class: 'rogue',
    type: 'passive',
    effects: { melee: 1, dex: 1 },
  },
  rogue_master_thief: {
    id: 'rogue_master_thief',
    name: 'Master Thief',
    description: '+2 melee attack modifier and +1 Armor Class.',
    class: 'rogue',
    type: 'passive',
    effects: { melee: 2, armor: 1 },
  },
  rogue_assassin: {
    id: 'rogue_assassin',
    name: 'Assassin',
    description: '+3 melee attack modifier and +2 Dexterity.',
    class: 'rogue',
    type: 'passive',
    effects: { melee: 3, dex: 2 },
  },
  rogue_dodge: {
    id: 'rogue_dodge',
    name: 'Dodge',
    description: 'Focus on dodging, gaining +2 Armor Class until your next turn.',
    class: 'rogue',
    type: 'active',
    target: 'self',
    cooldown: 3,
    cost: 4,
    effects: { buff: { armor: 2, duration: 1 } },
  },
  rogue_dual_strike: {
    id: 'rogue_dual_strike',
    name: 'Dual Strike',
    description: 'Strike twice with +2 melee damage.',
    class: 'rogue',
    type: 'active',
    target: 'enemy',
    range: 1,
    cooldown: 2,
    cost: 5,
    effects: { meleeDamage: { amount: 2 } },
  },
  rogue_killing_blow: {
    id: 'rogue_killing_blow',
    name: 'Killing Blow',
    description: 'Deliver a devastating killing blow with +4 melee damage.',
    class: 'rogue',
    type: 'active',
    target: 'enemy',
    range: 1,
    cooldown: 3,
    cost: 7,
    effects: { meleeDamage: { amount: 4 } },
  },
  /* ── Ranger (newer) ── */
  ranger_ranger_training: {
    id: 'ranger_ranger_training',
    name: 'Ranger Training',
    description: '+1 ranged attack modifier and +1 Dexterity.',
    class: 'ranger',
    type: 'passive',
    effects: { ranged: 1, dex: 1 },
  },
  ranger_eagle_eye: {
    id: 'ranger_eagle_eye',
    name: 'Eagle Eye',
    description: '+2 ranged attack modifier and +1 Dexterity.',
    class: 'ranger',
    type: 'passive',
    effects: { ranged: 2, dex: 1 },
  },
  ranger_master_ranger: {
    id: 'ranger_master_ranger',
    name: 'Master Ranger',
    description: '+3 ranged attack modifier and +2 Dexterity.',
    class: 'ranger',
    type: 'passive',
    effects: { ranged: 3, dex: 2 },
  },
  ranger_precise_shot: {
    id: 'ranger_precise_shot',
    name: 'Precise Shot',
    description: 'Take careful aim, +2 ranged damage to a single target.',
    class: 'ranger',
    type: 'active',
    target: 'enemy',
    range: 20,
    cooldown: 2,
    cost: 5,
    effects: { rangedDamage: { amount: 2 } },
  },
  ranger_volley: {
    id: 'ranger_volley',
    name: 'Volley',
    description: 'Fire a volley of arrows, +2 ranged damage to all enemies in area.',
    class: 'ranger',
    type: 'active',
    target: 'area',
    range: 15,
    cooldown: 3,
    cost: 6,
    effects: { ranged_aoe: 2 },
  },
  /* ── Barbarian (newer) ── */
  barbarian_battle_hardened: {
    id: 'barbarian_battle_hardened',
    name: 'Battle Hardened',
    description: '+1 Strength and +5 Max HP.',
    class: 'barbarian',
    type: 'passive',
    effects: { str: 1, hp: 5 },
  },
  barbarian_savage_warrior: {
    id: 'barbarian_savage_warrior',
    name: 'Savage Warrior',
    description: '+2 Strength and +1 Armor Class.',
    class: 'barbarian',
    type: 'passive',
    effects: { str: 2, armor: 1 },
  },
  barbarian_warlord: {
    id: 'barbarian_warlord',
    name: 'Warlord',
    description: '+2 Strength, +2 melee and +8 Max HP.',
    class: 'barbarian',
    type: 'passive',
    effects: { str: 2, melee: 2, hp: 8 },
  },
  barbarian_rampage: {
    id: 'barbarian_rampage',
    name: 'Rampage',
    description: 'Enter a rampage, dealing +3 melee damage to a nearby enemy.',
    class: 'barbarian',
    type: 'active',
    target: 'enemy',
    range: 1,
    cooldown: 2,
    cost: 5,
    effects: { meleeDamage: { amount: 3 } },
  },
  barbarian_titan_strike: {
    id: 'barbarian_titan_strike',
    name: 'Titan Strike',
    description: 'Devastating strike dealing +3 melee damage to all enemies in range.',
    class: 'barbarian',
    type: 'active',
    target: 'area',
    range: 2,
    cooldown: 3,
    cost: 7,
    effects: { meleeDamage: { amount: 3 } },
  },
};

/**
 * Return all talent IDs (passive + active) for a given class.
 * Used at player creation to populate the full talents array.
 */
export function getClassTalents(classType: CharacterClass): string[] {
  return Object.entries(TALENTS)
    .filter(([, t]) => t.class === classType)
    .map(([key]) => key);
}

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
    effects: { armor: 3 },   // +3 AC via armor bonus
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
    effects: { armor: -6 },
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
  /* ── Talent buff/debuff templates ── */
  parry_buff: {
    id: 'parry_buff',
    name: 'Parry',
    duration: 2,
    effects: { armor: 2 },
  },
  battle_cry_buff: {
    id: 'battle_cry_buff',
    name: 'Battle Cry',
    duration: 2,
    effects: { melee: 1, ranged: 1 },
  },
  shield_bash_debuff: {
    id: 'shield_bash_debuff',
    name: 'Bashed',
    duration: 1,
    effects: { armor: -4 },
  },
  berserk_buff: {
    id: 'berserk_buff',
    name: 'Berserk',
    duration: 3,
    effects: { str: 3 },
  },
  frenzy_buff: {
    id: 'frenzy_buff',
    name: 'Frenzy',
    duration: 1,
    effects: { melee: 2 },
  },
  war_cry_buff: {
    id: 'war_cry_buff',
    name: 'War Cry',
    duration: 2,
    effects: { str: 1, armor: 1 },
  },
  iron_skin_buff: {
    id: 'iron_skin_buff',
    name: 'Iron Skin',
    duration: 2,
    effects: { armor: 3 },
  },
  evasion_buff: {
    id: 'evasion_buff',
    name: 'Evasion',
    duration: 2,
    effects: { armor: 2 },
  },
  stunning_arrow_debuff: {
    id: 'stunning_arrow_debuff',
    name: 'Stunned',
    duration: 1,
    effects: { armor: -6 },
  },
  camouflage_buff: {
    id: 'camouflage_buff',
    name: 'Camouflage',
    duration: 2,
    effects: { armor: 2 },
  },
  /* ── Spell buff/debuff templates ── */
  mirror_image_buff: {
    id: 'mirror_image_buff',
    name: 'Mirror Image',
    duration: 2,
    effects: { armor: 4 },   // +4 AC dodge = very hard to hit
  },
  segfault_debuff: {
    id: 'segfault_debuff',
    name: 'Segfaulted',
    duration: 1,
    effects: { melee: -5, ranged: -5, magic: -5 }, // disables abilities
  },
  berserk_bleed: {
    id: 'berserk_bleed',
    name: 'Berserk Bleed',
    duration: 3,
    effects: {},   // hp_loss handled in tick logic, no stat change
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
    cooldown: 0,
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
    cooldown: 0,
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
    cooldown: 0,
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
    cooldown: 0,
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
    cooldown: 0,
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
    cooldown: 0,
  },
  teleport: {
    id: 'teleport',
    name: 'Teleport',
    description: 'Instantly move to any empty cell within range 6.',
    type: 'utility',
    target: 'area',
    range: 6,
    apCost: 1,
    mpCost: 7,
    cooldown: 0,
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
    cooldown: 0,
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
    cooldown: 0,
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
    cooldown: 0,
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
    cooldown: 0,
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
    cooldown: 0,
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
    cooldown: 0,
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
    cooldown: 0,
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
    cooldown: 0,
    buffId: 'mirror_image_buff',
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
    cooldown: 0,
    aoeRadius: 99,
  },
  mass_heal: {
    id: 'mass_heal',
    name: 'Mass Heal',
    description: 'Heal all nearby allies for 20 HP.',
    type: 'heal',
    target: 'area',
    range: 8,
    healing: 20,
    apCost: 1,
    mpCost: 4,
    cooldown: 0,
    aoeRadius: 8,
  },
  blizzard: {
    id: 'blizzard',
    name: 'Blizzard',
    description: 'Freezing storm dealing 8 damage and slowing enemies.',
    type: 'damage',
    target: 'area',
    range: 12,
    damage: 8,
    apCost: 1,
    mpCost: 6,
    cooldown: 0,
    aoeRadius: 2,
  },
  time_warp: {
    id: 'time_warp',
    name: 'Time Warp',
    description: 'Distort time, stunning all enemies for 1 turn.',
    type: 'debuff',
    target: 'area',
    range: 12,
    apCost: 1,
    mpCost: 6,
    cooldown: 0,
    aoeRadius: 99,
  },
  meteor: {
    id: 'meteor',
    name: 'Meteor',
    description: 'Call down a devastating meteor dealing 15 damage to ALL enemies.',
    type: 'damage',
    target: 'area',
    range: 12,
    damage: 15,
    apCost: 1,
    mpCost: 6,
    cooldown: 0,
    aoeRadius: 99,
  },
};

/** Mage default spell list — includes all 16 backend spells. */
export const MAGE_SPELLS = [
  'magic_missile', 'fireball', 'lightning_bolt', 'frost_bolt',
  'heal', 'healing_word', 'mage_armor', 'teleport',
  'blindness', 'tig', 'segfault', 'memory_leak',
  'silence', 'chain_lightning', 'mirror_image', 'fork_bomb',
  'mass_heal', 'blizzard', 'time_warp', 'meteor',
];

/* ──────────────────────────────────────────────
 * 6. ITEMS (equipment, potions, consumables)
 * ────────────────────────────────────────────── */

export interface Item {
  id: string;
  name: string;
  category: string;
  type: 'passive' | 'active';
  description: string;
  class?: CharacterClass;
  cost?: number;
  uses?: number;
  effect: Record<string, number>;
}

export const ITEMS: Record<string, Item> = {
  small_healing_potion: { id: 'it01', name: 'Small healing potion', category: 'potion', type: 'active', description: 'Recover 10 hit points', uses: 1, cost: 4, effect: { hp: 10 } },
  small_shield: { id: 'it02', name: 'Small shield', category: 'shield', type: 'passive', description: '+2 Armor class', class: 'fighter', cost: 5, effect: { armor: 2 } },
  leather_armor: { id: 'it03', name: 'Leather armor', category: 'equipment', type: 'passive', description: '+3 Armor class', cost: 7, effect: { armor: 3 } },
  full_armor: { id: 'it04', name: 'Full armor', category: 'equipment', type: 'passive', description: '+4 Armor class, -2 Movement', class: 'fighter', cost: 12, effect: { armor: 4, movement: -2 } },
  speed_boots: { id: 'it05', name: 'Speed boots', category: 'equipment', type: 'passive', description: '+2 Movement', cost: 6, effect: { movement: 2 } },
  small_mana_potion: { id: 'it06', name: 'Small mana potion', category: 'potion', type: 'active', description: '+5 magic points', uses: 1, cost: 5, effect: { magicPoints: 5 } },
  large_shield: { id: 'it07', name: 'Large shield', category: 'shield', type: 'passive', description: '+3 Armor class, -1 movement', class: 'fighter', cost: 12, effect: { armor: 3, movement: -1 } },
  large_healing_potion: { id: 'it08', name: 'Large healing potion', category: 'potion', type: 'active', description: 'Recover 20 hit points', uses: 1, cost: 12, effect: { hp: 20 } },
  large_mana_potion: { id: 'it09', name: 'Large mana potion', category: 'potion', type: 'active', description: '+10 magic points', uses: 1, cost: 12, effect: { magicPoints: 10 } },
  leather_helmet: { id: 'it10', name: 'Leather helmet', category: 'equipment', type: 'passive', description: '+1 Armor class', cost: 5, effect: { armor: 1 } },
  ring_of_protection: { id: 'it11', name: 'Ring of Protection', category: 'equipment', type: 'passive', description: '+1 Armor class', cost: 5, effect: { armor: 1 } },
  amulet_of_vitality: { id: 'it12', name: 'Amulet of Vitality', category: 'equipment', type: 'passive', description: '+8 Max HP', cost: 10, effect: { hp: 8 } },
  chainmail: { id: 'it13', name: 'Chainmail', category: 'equipment', type: 'passive', description: '+4 Armor class', class: 'fighter', cost: 16, effect: { armor: 4 } },
  boots_of_haste: { id: 'it14', name: 'Boots of Haste', category: 'equipment', type: 'passive', description: '+3 Movement', cost: 17, effect: { movement: 3 } },
  greater_healing_potion: { id: 'it15', name: 'Greater Healing Potion', category: 'potion', type: 'active', description: 'Recover 35 hit points', uses: 1, cost: 20, effect: { hp: 35 } },
  greater_mana_potion: { id: 'it16', name: 'Greater Mana Potion', category: 'potion', type: 'active', description: '+20 magic points', uses: 1, cost: 20, effect: { magicPoints: 20 } },
  elven_cloak: { id: 'it17', name: 'Elven Cloak', category: 'equipment', type: 'passive', description: '+2 Armor class, +1 Movement', cost: 22, effect: { armor: 2, movement: 1 } },
  wizards_robe: { id: 'it18', name: "Wizard's Robe", category: 'equipment', type: 'passive', description: '+2 Armor class, +5 Max HP, +2 Magic points recovered per turn', class: 'mage', cost: 25, effect: { armor: 2, hp: 5, magicPointsRecoveredPerTurn: 2 } },
  knights_plate: { id: 'it19', name: "Knight's Plate", category: 'equipment', type: 'passive', description: '+5 Armor class, -1 Movement', class: 'fighter', cost: 29, effect: { armor: 5, movement: -1 } },
  supreme_healing_potion: { id: 'it20', name: 'Supreme Healing Potion', category: 'potion', type: 'active', description: 'Recover 50 hit points', uses: 1, cost: 30, effect: { hp: 50 } },
  supreme_mana_potion: { id: 'it21', name: 'Supreme Mana Potion', category: 'potion', type: 'active', description: '+35 magic points', uses: 1, cost: 30, effect: { magicPoints: 35 } },
  dragon_scale_armor: { id: 'it22', name: 'Dragon Scale Armor', category: 'equipment', type: 'passive', description: '+6 Armor class, -2 Movement', class: 'fighter', cost: 30, effect: { armor: 6, movement: -2 } },
};

/* ──────────────────────────────────────────────
 * 7. AI ENEMY PRESETS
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
