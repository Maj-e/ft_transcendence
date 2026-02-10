# Exercise 02 — The Spell Library (ES Modules)

## 📜 Quest

The real ft_transcendence game-logic uses ES Modules (`import`/`export`) to organize
code across files. Now you'll learn to split your code into modules — just like the
project does with `Game`, `Player`, `Fighter`, `Mage`, etc.

## 📖 Theory

```javascript
// === Named Exports (multiple per file) ===

// weapons.js
export const SWORD_DAMAGE = 15;
export function createSword(name) {
    return { name, damage: SWORD_DAMAGE };
}
export class Weapon {
    constructor(name) { this.name = name; }
}

// main.js — Named imports (use curly braces)
import { SWORD_DAMAGE, createSword, Weapon } from './weapons.js';

// === Default Export (one per file) ===

// hero.js
export default class Hero {
    constructor(name) { this.name = name; }
}

// main.js — Default import (no curly braces, any name)
import Hero from './hero.js';
import MyHero from './hero.js'; // Same thing, different name

// === Mix both ===
import Hero, { SWORD_DAMAGE, createSword } from './hero.js';

// === Rename on import ===
import { createSword as forge } from './weapons.js';
```

### How the real project uses modules:
```javascript
// backend/game-logic/srcs/classes/player.js
import { Fighter } from '../systems/characterClasses/fighter.js'
import { Mage } from '../systems/characterClasses/mage.js'
export class Player { ... }

// backend/game-logic/srcs/classes/game.js
import { Player } from './player.js';
export class Game { ... }
```

### Enabling ES Modules in Node.js
Either:
1. Add `"type": "module"` to `package.json`
2. OR use `.mjs` file extension

## 🎯 Objective

Create a multi-file spell system using ES Modules.

## File Structure
```
ex02/
├── package.json       (with "type": "module")
├── main.js            (entry point — imports everything)
├── spell.js           (Spell class — default export)
├── spellBook.js       (SpellBook class + constants — named exports)
└── solution/
    ├── package.json
    ├── main.js
    ├── spell.js
    └── spellBook.js
```

## Expected Output
```
=== Spell Library ===
--- Available Spells ---
Fireball — Fire (damage: 30, cost: 25 MP)
Ice Lance — Ice (damage: 22, cost: 18 MP)
Thunder Strike — Lightning (damage: 40, cost: 35 MP)
Heal — Holy (healing: 25, cost: 20 MP)
--- Spell Book ---
Book: Arcane Grimoire (4 spells)
--- Casting ---
Cast Fireball! Deals 30 Fire damage (25 MP)
Cast Ice Lance! Deals 22 Ice damage (18 MP)
Cast Thunder Strike! Deals 40 Lightning damage (35 MP)
Cast Heal! Restores 25 HP (20 MP)
--- Stats ---
Total spells: 4
Max damage spell: Thunder Strike (40)
Total MP cost: 98
```

## 📝 Instructions

1. **spell.js**: `default export` a `Spell` class with `constructor(name, element, damage, mpCost)` and a `cast()` method
2. **spellBook.js**: `named export` a `SpellBook` class that stores spells, and export constants like `MAX_SPELLS`
3. **main.js**: Import from both files, create spells, add to book, cast them, show stats
4. **package.json**: Just `{ "type": "module" }`

## How to Run
```bash
node main.js
```
