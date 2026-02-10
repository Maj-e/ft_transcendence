# Exercise 03 — The Arcane Merger (Spread & Rest)

## 📜 Quest

The archmage needs to **merge** spell books, **copy** scroll collections, and create
functions that accept **any number of arguments**. Master the spread (`...`) and rest
(`...args`) operators!

## 📖 Theory

### Spread Operator (`...`) — Expands
```javascript
// Copy an array (shallow)
const original = [1, 2, 3];
const copy = [...original];   // [1, 2, 3] — new array!

// Merge arrays
const a = [1, 2];
const b = [3, 4];
const merged = [...a, ...b];  // [1, 2, 3, 4]

// Copy an object
const hero = { name: "Kael", hp: 100 };
const clone = { ...hero };    // { name: "Kael", hp: 100 }

// Merge objects (later properties override earlier ones)
const base = { hp: 100, mp: 50 };
const buff = { mp: 80, str: 15 };
const result = { ...base, ...buff }; // { hp: 100, mp: 80, str: 15 }
```

### Rest Operator (`...args`) — Collects
```javascript
// Collect remaining arguments into an array
function sumAll(...numbers) {
    return numbers.reduce((sum, n) => sum + n, 0);
}
sumAll(1, 2, 3, 4); // 10

// Rest with destructuring
const [first, second, ...remaining] = [10, 20, 30, 40, 50];
// first = 10, second = 20, remaining = [30, 40, 50]
```

## 🎯 Objective

Use spread and rest to manage spell books, merge inventories, and create flexible
functions.

## Expected Output
```
=== Spell Book Merge ===
Fire spells: Fireball, Flame Wave
Ice spells: Frost Bolt, Blizzard
All spells: Fireball, Flame Wave, Frost Bolt, Blizzard, Lightning Strike
Total spells: 5
=== Inventory Merge ===
Base inventory: Sword, Shield, Potion
Loot: Gold Ring, Magic Scroll
Merged: Sword, Shield, Potion, Gold Ring, Magic Scroll
Original unchanged: Sword, Shield, Potion
=== Character Merge ===
Base: {"name":"Hero","hp":100,"mp":50}
Buffs: {"hp":150,"str":20}
Merged: {"name":"Hero","hp":150,"mp":50,"str":20}
=== Rest Operator ===
Sum of all damage: 55
First: Aldric, Second: Kael, Rest: Luna, Bran, Zara
=== Practical: Party Buff ===
Aldric: HP 110 (buffed +10)
Kael: HP 110 (buffed +10)
Luna: HP 110 (buffed +10)
```

## 📝 Instructions

1. Merge two spell arrays and add one more element using spread
2. Merge inventories without modifying the original (prove original is unchanged)
3. Merge two objects using spread (show that later props override earlier)
4. Create a function using rest (`...args`) that sums all arguments
5. Destructure an array using rest to get first, second, and remaining
6. Create a `buffParty` function that takes a buff amount and `...heroes` (rest)

## How to Run
```bash
node main.js
```
