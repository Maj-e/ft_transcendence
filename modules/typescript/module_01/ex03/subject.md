# Exercise 03 — The Oracle's Discernment

## 📜 Quest

When you have a **union type**, TypeScript doesn't know which variant you have.
You need to **narrow** the type using runtime checks — this is called **type narrowing**.

```typescript
type Entity = Hero | Monster;

function describe(entity: Entity) {
  if ("spells" in entity) {
    // TypeScript knows: entity is Hero (has spells)
  } else {
    // TypeScript knows: entity is Monster
  }
}
```

**Type guards** are functions that perform these checks:
```typescript
function isHero(entity: Entity): entity is Hero {
  return "class" in entity;
}
```

The `entity is Hero` return type is a **type predicate** — it tells TypeScript
to narrow the type when the function returns `true`.

## 🎯 Objective

Use type narrowing and custom type guards to safely handle different game entity types.

## Expected Output
```
=== typeof Narrowing ===
Processing string: "Hello, Adventurer!" (length: 18)
Processing number: 42 (doubled: 84)
Processing boolean: true (negated: false)
Processing string: "Dragon Slayer" (length: 13)
=== in Narrowing ===
[HERO] Aldric — Paladin (Level 10, HP: 120)
[MONSTER] Goblin — beast (HP: 30, Damage: 8)
[HERO] Lyra — Mage (Level 8, HP: 80)
[MONSTER] Dragon — dragon (HP: 500, Damage: 45)
[NPC] Merchant Galen sells 3 items (friendly: true)
=== Custom Type Guards ===
Aldric can cast spells: Fireball, Heal
Goblin attacks for 8 physical damage
Lyra can cast spells: Lightning Bolt, Shield
Dragon attacks for 45 fire damage
=== Discriminated Unions ===
[ATTACK] Aldric attacks for 25 damage
[CAST] Lyra casts Fireball (cost: 3 MP)
[MOVE] Theron moves to (5, 3)
[DEFEND] Aldric raises defense by 5
```

## 📝 Instructions

1. **typeof narrowing**: Write a function `processValue(value: string | number | boolean): void`
   that uses `typeof` to handle each type differently

2. **in narrowing**: Define types:
   - `Hero = { kind: "hero"; name: string; class: string; level: number; hp: number }`
   - `Monster = { kind: "monster"; name: string; species: string; hp: number; damage: number }`
   - `NPC = { kind: "npc"; name: string; itemCount: number; friendly: boolean }`
   - `GameEntity = Hero | Monster | NPC`
   Write a function that uses `entity.kind` to narrow and print each type

3. **Custom type guards**: Define:
   - `SpellCaster` with `name: string; spells: string[]`
   - `Attacker` with `name: string; damage: number; damageType: string`
   - `Combatant = SpellCaster | Attacker`
   - Write `isSpellCaster(c: Combatant): c is SpellCaster`
   Use the type guard to process each combatant

4. **Discriminated union**: Define `GameAction` as a union with a `type` discriminant:
   - `{ type: "attack"; player: string; damage: number }`
   - `{ type: "cast"; player: string; spell: string; cost: number }`
   - `{ type: "move"; player: string; x: number; y: number }`
   - `{ type: "defend"; player: string; defenseBonus: number }`
   Write a function that processes each action with a `switch` statement

## 💡 Hints

- `typeof` checks: `typeof x === "string"`, `typeof x === "number"`
- `in` checks: `"spells" in entity`
- Type predicates: `function isX(val: A | B): val is A`
- Discriminated unions use a common field (like `kind` or `type`) with literal types
- `switch` on the discriminant for exhaustive checking (TypeScript catches missing cases)

## How to Run
```bash
npx tsx main.ts
```
