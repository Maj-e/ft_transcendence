# Exercise 03 — The Alchemist's Transformations

## 📜 Quest

TypeScript provides **utility types** that transform existing types — like an alchemist
transforming lead into gold. Instead of redefining types, you transform them:

```typescript
interface Hero {
  name: string;
  hp: number;
  mp: number;
  class: string;
  level: number;
}

type HeroPreview = Pick<Hero, "name" | "class">;     // Only name and class
type HeroWithoutMp = Omit<Hero, "mp">;                // Everything except mp
type HeroUpdate = Partial<Hero>;                       // All properties optional
type HeroRequired = Required<HeroUpdate>;              // All properties required
type HeroStats = Record<string, number>;               // { [key: string]: number }
```

## 🎯 Objective

Use utility types to create variations of game types without redefining them.

## Expected Output
```
=== Full Spell ===
Fireball [fire] — Cost: 3 MP, 2 AP — CD: 3 — Target: area
Deal 5 magic damage to target and nearby enemies.
=== Pick: Spell Preview (name + school only) ===
Fireball (fire)
Lightning Bolt (lightning)
Heal (heal)
=== Omit: Spell Without Cooldown ===
Fireball [fire] — Cost: 3 MP, 2 AP — Target: area
=== Partial: Spell Update ===
Before: Fireball — Cost: 3 MP, CD: 3
After update (costMP: 5, cooldown: 4): Fireball — Cost: 5 MP, CD: 4
=== Required: Complete Character Sheet ===
Aldric the Paladin (Level 10)
HP: 120 | MP: 40 | STR: 18 | DEX: 12 | INT: 10
Guild: Order of the Silver Dawn | Title: Dragon Slayer
=== Record: Damage Resistances ===
Dragon resistances:
  fire: 90%
  ice: 20%
  lightning: 50%
  physical: 60%
  magic: 30%
=== Record: Inventory Count ===
Aldric's bags:
  Health Potion: 5
  Mana Potion: 3
  Elixir: 1
  Antidote: 2
=== Readonly: Immutable Config ===
Game config: maxPlayers=4, turnTime=30, mapSize=20
=== Combining Utility Types ===
Character Summary (Pick + Partial):
  Name: Aldric
  Class: Paladin
  Level: not set
```

## 📝 Instructions

1. Define a full `Spell` interface (name, school, costMP, costAP, cooldown, target, description)

2. Use `Pick<Spell, "name" | "school">` to create a `SpellPreview` type

3. Use `Omit<Spell, "cooldown">` to create a `SpellWithoutCooldown` type

4. Use `Partial<Spell>` to create a `SpellUpdate` type. Write a function
   `updateSpell(spell: Spell, update: SpellUpdate): Spell` using spread operator

5. Define an optional `CharacterSheet` interface (with optional guild?, title?).
   Use `Required<CharacterSheet>` to create `CompleteCharacterSheet`

6. Use `Record<string, number>` for:
   - Damage resistances (fire, ice, lightning, physical, magic → percentage)
   - Inventory count (item name → quantity)

7. Use `Readonly<T>` to create an immutable game config

8. **Combine** utility types: `Partial<Pick<Hero, "name" | "class" | "level">>` for a character summary

## 💡 Hints

- `Pick<T, K>` — select specific properties from T
- `Omit<T, K>` — remove specific properties from T
- `Partial<T>` — make all properties optional
- `Required<T>` — make all properties required
- `Record<K, V>` — object with keys K and values V
- `Readonly<T>` — make all properties readonly
- Combine with `&` (intersection): `Pick<A, "x"> & Partial<B>`
- Spread operator merges: `{ ...spell, ...update }`

## 🔗 Project Connection

Utility types are everywhere in real TypeScript projects. The project uses `Record`
for maps, `Partial` for update operations, `Pick` for API responses that don't
need all fields, and `Readonly` for configuration objects.

## How to Run
```bash
npx tsx main.ts
```
