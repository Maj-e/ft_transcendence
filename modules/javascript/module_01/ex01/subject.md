# Exercise 01 — The Hero's Inventory (Objects & Destructuring)

## 📜 Quest

Every hero carries an inventory. In JavaScript, **objects** are the perfect way to
represent complex data — key-value pairs that describe a thing.

## 📖 Theory

```javascript
// Creating objects
const hero = {
    name: "Aldric",
    hp: 100,
    class: "Fighter",
    weapon: { name: "Iron Sword", damage: 15 }
};

// Accessing properties
hero.name;           // "Aldric" (dot notation)
hero["class"];       // "Fighter" (bracket notation)
hero.weapon.damage;  // 15 (nested access)

// Destructuring — extract values into variables
const { name, hp } = hero;             // name = "Aldric", hp = 100
const { weapon: { damage } } = hero;   // damage = 15

// Adding / modifying properties
hero.mp = 50;           // Add new property
hero.hp = 80;           // Modify existing
delete hero.mp;         // Remove property

// Check if key exists
"name" in hero;         // true
hero.hasOwnProperty("name"); // true
```

## 🎯 Objective

Create a hero with a nested inventory and display it using destructuring.

## Expected Output
```
=== Hero Profile ===
Name: Seraphina
Class: Mage
Level: 7
HP: 85/100 | MP: 120/120
--- Equipment ---
Weapon: Crystal Staff (damage: 22)
Armor: Mystic Robes (defense: 8)
--- Inventory ---
Items: Mana Potion, Scroll of Fire, Phoenix Feather
Item count: 3
--- Destructured Stats ---
Hero seraphina is a level 7 Mage
Weapon deals 22 damage
Has 3 items in bag
```

## 📝 Instructions

1. Create a hero object with: name, class, level, hp, maxHp, mp, maxMp
2. Add nested objects: `weapon: { name, damage }`, `armor: { name, defense }`
3. Add an `inventory` array with 3 item strings
4. Display the hero profile using dot notation
5. Use **destructuring** to extract: name, level, class from hero
6. Use **nested destructuring** to extract weapon damage
7. Convert name to lowercase for the destructured output

## 💡 Hints

- `const { name: heroName } = hero;` renames during destructuring
- `hero.inventory.join(", ")` for displaying array items
- Nested destructuring: `const { weapon: { damage } } = hero;`

## How to Run
```bash
node main.js
```
