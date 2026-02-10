# Exercise 01 — The Inventory List

## 📜 Quest

Heroes carry inventories — lists of items, each with a specific type. TypeScript
provides two ways to type collections:

**Arrays** — variable-length lists where every element has the same type:
```typescript
let potions: string[] = ["Health Potion", "Mana Potion"];
let damage: number[] = [10, 25, 8];
```

**Tuples** — fixed-length lists where each position has a specific type:
```typescript
let weapon: [string, number, boolean] = ["Excalibur", 50, true];
// [name, damage, isEquipped]
```

## 🎯 Objective

Manage a hero's inventory using typed arrays and tuples.

## Expected Output
```
=== Inventory ===
Items: Health Potion, Mana Potion, Elixir, Antidote
Item count: 4
Damage rolls: 8, 12, 6, 20, 15
Total damage: 61
=== Equipment Slots ===
Weapon: Flamebrand (ATK: 45, Equipped: true)
Armor: Dragon Scale Mail (DEF: 30, Equipped: true)
Ring: Ring of Wisdom (BONUS: 15, Equipped: false)
=== Party Members ===
Aldric (Level 5)
Lyra (Level 3)
Theron (Level 7)
```

## 📝 Instructions

1. Create a `string[]` array called `items` with: "Health Potion", "Mana Potion", "Elixir", "Antidote"
2. Create a `number[]` array called `damageRolls` with: 8, 12, 6, 20, 15
3. Calculate the total damage using `.reduce()`
4. Create three **tuples** of type `[string, number, boolean]` for equipment:
   - `weapon`: ["Flamebrand", 45, true]
   - `armor`: ["Dragon Scale Mail", 30, true]
   - `ring`: ["Ring of Wisdom", 15, false]
5. Create an `Array<[string, number]>` called `party` — an array of tuples:
   - ["Aldric", 5], ["Lyra", 3], ["Theron", 7]
6. Print everything as shown in the expected output

## 💡 Hints

- Two ways to write array types: `string[]` or `Array<string>` — both work
- Tuples must have **exactly** the number of elements declared
- Access tuple elements like arrays: `weapon[0]` is the name, `weapon[1]` is damage
- `.reduce((sum, n) => sum + n, 0)` sums an array of numbers
- You can loop over an array of tuples with `for...of`

## How to Run
```bash
npx tsx main.ts
```
