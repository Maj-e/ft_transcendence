# Exercise 00 — The Arcane Codex

## 📜 Quest

In the real project, **all game data** is defined by TypeScript types. The `Position`
type tells you where a player stands on the grid. The `Weapon` type defines what they
carry. The `Spell` type defines what magic they can cast.

These aren't abstract exercises — they're the **exact** shapes used by the game engine.
Look at these real project files:

- `backend/game-logic/data/weapons.json` — weapon data
- `backend/game-logic/data/spells.json` — spell data
- `shared/types.ts` — shared type definitions

Your job: define TypeScript types that match the real game data.

## 🎯 Objective

Define a complete set of game types inspired by the real project, create game objects,
and validate them.

## Expected Output
```
=== Positions ===
Aldric stands at (3, 5) facing north
Lyra stands at (7, 2) facing east
Distance between heroes: 5
=== Weapons ===
One-Handed Sword: melee, one-handed, range 1, skill: melee
Bow: ranged, two-handed, range 8, skill: ranged
=== Spells ===
[mage] Fireball (fire) — 3 MP, 2 AP, CD: 3
  Target: area — Deal 5 magic damage to target and nearby enemies.
[mage] Heal (heal) — 6 MP, 2 AP, CD: 3
  Target: ally — Restore 10 HP.
[mage] Lightning Bolt (lightning) — 3 MP, 2 AP, CD: 2
  Target: enemy — Deal 6 magic damage.
=== Game Players ===
[P1] Aldric (fighter) — HP: 30/30, MP: 5/5, AP: 6, AC: 14
  Position: (3, 5) | Facing: north | Alive: true
  Weapon: One-Handed Sword
  Spells: none
  Buffs: Shield of Faith (2 turns), Battle Rage (3 turns)
[P2] Lyra (mage) — HP: 20/20, MP: 15/15, AP: 4, AC: 10
  Position: (7, 2) | Facing: east | Alive: true
  Weapon: Staff
  Spells: Fireball, Heal, Lightning Bolt
  Buffs: Mage Armor (3 turns)
=== Validation ===
All types compile correctly!
Weapon type guard: One-Handed Sword is melee: true
Spell belongs to class: Fireball is mage spell: true
Player is alive: Aldric alive: true
```

## 📝 Instructions

1. Define types matching the real project:

```typescript
type Direction = "north" | "south" | "east" | "west";

interface Position {
  x: number;
  y: number;
  facing: Direction;
}

type WeaponType = "melee" | "ranged";
type Handedness = "one" | "two";
type AttackSkill = "melee" | "ranged";

interface Weapon {
  id: string;
  name: string;
  type: WeaponType;
  handedness: Handedness;
  range: number;
  attackSkill: AttackSkill;
}

type SpellSchool = "fire" | "ice" | "lightning" | "arcane" | "heal" | "control";
type SpellTarget = "self" | "enemy" | "ally" | "area";
type CharacterClass = "fighter" | "mage" | "ranger" | "rogue" | "barbarian";

interface Spell {
  id: string;
  name: string;
  class: CharacterClass;
  costMP: number;
  costAP: number;
  cooldown: number;
  school: SpellSchool;
  target: SpellTarget;
  description: string;
}

interface Buff {
  name: string;
  duration: number;
}

interface GamePlayer {
  id: string;
  name: string;
  class: CharacterClass;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  ap: number;
  ac: number;
  position: Position;
  isAlive: boolean;
  weapon: Weapon;
  spells: Spell[];
  buffs: Buff[];
}
```

2. Create sample data matching the real project's JSON structures
3. Write helper functions:
   - `calculateDistance(a: Position, b: Position): number`
   - `isMeleeWeapon(weapon: Weapon): boolean`
   - `isClassSpell(spell: Spell, charClass: CharacterClass): boolean`
4. Print everything as shown

## 💡 Hints

- Distance formula: `Math.round(Math.sqrt((b.x - a.x) ** 2 + (b.y - a.y) ** 2))`
- Match the weapon shapes from `backend/game-logic/data/weapons.json`
- Match the spell shapes from `backend/game-logic/data/spells.json`
- The `GamePlayer` interface is the single most important type in the game

## How to Run
```bash
npx tsx main.ts
```
