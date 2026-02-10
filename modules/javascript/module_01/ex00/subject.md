# Exercise 00 — The Party Roster (Arrays)

## 📜 Quest

The guild master needs you to manage a party of adventurers using **arrays** —
JavaScript's ordered list data structure.

## 📖 Theory

```javascript
// Creating arrays
const heroes = ["Aldric", "Kael", "Luna"];

// Accessing elements (zero-indexed)
heroes[0]; // "Aldric"
heroes[2]; // "Luna"

// Array methods
heroes.push("Zara");      // Add to end
heroes.pop();              // Remove from end
heroes.length;             // Number of elements

// Iteration methods (THE BIG THREE)
heroes.forEach(h => console.log(h));           // Loop (no return)
heroes.map(h => h.toUpperCase());              // Transform → new array
heroes.filter(h => h.startsWith("A"));         // Filter → new array
heroes.find(h => h === "Kael");                // Find first match → element
```

## 🎯 Objective

Manage a party of heroes with their power levels.

## Expected Output
```
=== Party Roster ===
Party members: Aldric, Kael, Luna, Bran
Party size: 4
--- Power Levels ---
Aldric: ★45
Kael: ★38
Luna: ★52
Bran: ★29
--- Analysis ---
Boosted powers: 55, 48, 62, 39
Strong heroes (power > 40): Aldric, Luna
Strongest hero: Luna (power: 52)
Total party power: 164
Average power: 41
```

## 📝 Instructions

1. Create an array of hero names: `["Aldric", "Kael", "Luna", "Bran"]`
2. Create a matching array of power levels: `[45, 38, 52, 29]`
3. Print party members joined by `, ` and the party size
4. Use `forEach` to print each hero with their power as stars
5. Use `map` to create a boosted array (power + 10 each)
6. Use `filter` to find heroes with power > 40
7. Use `find` (or manual search) to find the strongest hero
8. Calculate total and average power using `reduce` or a loop

## 💡 Hints

- `arr.join(", ")` turns an array into a comma-separated string
- `arr.reduce((sum, n) => sum + n, 0)` sums an array
- `Math.floor()` rounds down

## How to Run
```bash
node main.js
```
