# Exercise 01 — The Enchanted Container

## 📜 Quest

A blacksmith builds **one chest design** that can hold ANY type of treasure — gold,
weapons, potions, scrolls. She doesn't build a separate chest for each type.

**Generics** work the same way. Instead of writing separate functions for each type,
you write ONE function with a **type parameter**:

```typescript
function firstItem<T>(items: T[]): T {
  return items[0];
}

firstItem<string>(["sword", "shield"]);  // returns string
firstItem<number>([10, 20, 30]);         // returns number
```

The `<T>` is a placeholder — it gets replaced with the actual type when you call it.

## 🎯 Objective

Create generic functions and a generic container class for game items.

## Expected Output
```
=== Generic Identity ===
String: Hello, Adventurer!
Number: 42
Boolean: true
=== Generic Container ===
[Potion Bag] Added: Health Potion
[Potion Bag] Added: Mana Potion
[Potion Bag] Added: Elixir
Potion Bag contains 3 items: Health Potion, Mana Potion, Elixir
First: Health Potion, Last: Elixir
[Weapon Rack] Added: Sword
[Weapon Rack] Added: Bow
Weapon Rack contains 2 items: Sword, Bow
=== Generic Pair ===
Weapon: Flamebrand → Damage: 45
Spell: Fireball → Cost: 3 MP
Hero: Aldric → Level: 10
=== Generic Filter ===
High damage weapons: Flamebrand (45), Thunder Hammer (38)
Cheap spells: Healing Word (1 MP), Shield (2 MP)
```

## 📝 Instructions

1. Write a generic function `identity<T>(value: T): T` that returns its argument
2. Create a generic class `Container<T>` with:
   - `private items: T[]`
   - `readonly name: string`
   - `add(item: T): void` — prints `[name] Added: item`
   - `getAll(): T[]`
   - `first(): T | undefined`
   - `last(): T | undefined`
   - `count(): number`
3. Create a generic interface `Pair<K, V>` with `key: K` and `value: V`
4. Write a generic function `filterBy<T>(items: T[], predicate: (item: T) => boolean): T[]`
5. Use everything with game-themed data as shown in the output

## 💡 Hints

- Generic parameters go in `<angle brackets>` before the `(parentheses)`
- You can have multiple generic params: `<K, V>`, `<T, U>`
- TypeScript often **infers** the generic type: `identity("hello")` → T is string
- A predicate is a function that returns `boolean`
- `T | undefined` means the function might return nothing (for empty containers)

## How to Run
```bash
npx tsx main.ts
```
