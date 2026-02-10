# Exercise 03 — The Shapeshifting Types

## 📜 Quest

Sometimes a value can be **more than one type**. A treasure chest might contain gold
(number) or an item (string). A character might be a Fighter, Mage, or Ranger.

**Type aliases** give custom names to types:
```typescript
type DamageType = "physical" | "magic" | "fire" | "ice";
type HpOrPercent = number | string;  // "50%" or 50
```

**Union types** let a value be one of several types:
```typescript
let reward: string | number = "Excalibur";  // could be an item name
reward = 500;                                 // or gold amount
```

## 🎯 Objective

Use type aliases and union types to model flexible game data.

## Expected Output
```
=== Character Classes ===
Fighter: melee (physical)
Mage: ranged (magic)
Ranger: ranged (physical)
Rogue: melee (physical)
=== Loot Drops ===
Gold: 500
Item: Enchanted Shield
Gold: 150
Item: Health Potion
=== Battle Log ===
[DAMAGE] Aldric deals 25 physical damage
[HEAL] Lyra restores 30 HP
[BUFF] Shield of Faith — Duration: 3 turns
[DAMAGE] Theron deals 18 fire damage
=== Status Check ===
Aldric: alive (HP: 85)
Goblin: dead (HP: 0)
Lyra: alive (HP: 100)
Dragon: alive (HP: 450)
```

## 📝 Instructions

1. Create type alias `CharacterClass` = `"Fighter" | "Mage" | "Ranger" | "Rogue"`
2. Create type alias `DamageType` = `"physical" | "magic" | "fire" | "ice"`
3. Create type alias `AttackRange` = `"melee" | "ranged"`
4. Create an interface `ClassInfo` with: `name: CharacterClass`, `range: AttackRange`, `damageType: DamageType`
5. Create type alias `LootDrop` = `{ type: "gold"; amount: number } | { type: "item"; name: string }`
6. Create type alias `BattleEvent` = union of three shapes:
   - `{ kind: "damage"; source: string; amount: number; damageType: DamageType }`
   - `{ kind: "heal"; source: string; amount: number }`
   - `{ kind: "buff"; name: string; duration: number }`
7. Create type alias `CreatureStatus` = `"alive" | "dead"`
8. Create a type `Creature` = `{ name: string; status: CreatureStatus; hp: number }`
9. Create arrays of each type and print as shown

## 💡 Hints

- Union types use `|` (pipe): `string | number`
- String literal types restrict to exact values: `"melee" | "ranged"`
- When you have a union of object shapes, check the discriminant field to narrow:
  ```typescript
  if (loot.type === "gold") { /* loot.amount is available */ }
  ```
- Type aliases use `type Name = ...;` — interfaces use `interface Name { ... }`
- Use type aliases for unions, interfaces for object shapes (convention)

## 🔗 Project Connection

The game logic uses exactly these patterns — character classes, damage types, and
spell schools are all string literal union types in the real code.

## How to Run
```bash
npx tsx main.ts
```
