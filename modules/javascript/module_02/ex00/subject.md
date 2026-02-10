# Exercise 00 — The Blacksmith's Forge (Functions)

## 📜 Quest

The blacksmith crafts weapons using different techniques — just like JavaScript has
different ways to define **functions**.

## 📖 Theory

```javascript
// 1. Function Declaration (hoisted — can be called before defined)
function greet(name) {
    return `Hello, ${name}!`;
}

// 2. Function Expression (NOT hoisted)
const greet = function(name) {
    return `Hello, ${name}!`;
};

// 3. Arrow Function (modern, concise)
const greet = (name) => `Hello, ${name}!`;

// Arrow function variations:
const double = x => x * 2;              // Single param: no parens needed
const add = (a, b) => a + b;            // Multiple params: parens required
const log = () => console.log("hi");    // No params: empty parens
const complex = (x) => {                // Multi-line: curly braces + return
    const result = x * 2;
    return result + 1;
};

// Default parameters
const attack = (damage, multiplier = 1) => damage * multiplier;
attack(10);     // 10
attack(10, 2);  // 20
```

## 🎯 Objective

Build a blacksmith's forge with functions for crafting, enhancing, and displaying weapons.

## Expected Output
```
=== The Blacksmith's Forge ===
--- Crafting ---
Crafted: Iron Sword (damage: 15, durability: 100)
Crafted: Steel Axe (damage: 22, durability: 100)
--- Enhancing ---
Enhanced Iron Sword: damage 15 → 19 (+4 bonus)
Enhanced Steel Axe: damage 22 → 26 (+4 bonus)
--- Critical Hit Calculator ---
Iron Sword normal hit: 19
Iron Sword critical hit: 38
Steel Axe normal hit: 26
Steel Axe critical hit: 78
--- Forge Summary ---
Weapons forged: 2
Total damage output: 45
Average damage: 22.5
```

## 📝 Instructions

1. **Function declaration**: `craftWeapon(name, damage)` — returns a weapon object `{ name, damage, durability: 100 }`
2. **Arrow function**: `enhanceWeapon` — takes a weapon and bonus, returns new weapon with increased damage
3. **Arrow function with default param**: `calculateHit(damage, critMultiplier = 2)` — returns `damage * critMultiplier`
4. **Arrow function**: `forgeSummary(weapons)` — returns `{ count, totalDamage, avgDamage }`
5. Craft 2 weapons, enhance them (bonus = 4), calculate hits, print summary

## How to Run
```bash
node main.js
```
