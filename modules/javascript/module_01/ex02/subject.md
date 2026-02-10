# Exercise 02 — Dungeon Crawler (Loops)

## 📜 Quest

You must traverse the dungeon room by room. JavaScript offers several types of
**loops** — each suited for different tasks.

## 📖 Theory

```javascript
// Classic for loop — when you need the index
for (let i = 0; i < 5; i++) {
    console.log(i); // 0, 1, 2, 3, 4
}

// for...of — iterate over VALUES (arrays, strings)
const items = ["Sword", "Shield", "Potion"];
for (const item of items) {
    console.log(item); // "Sword", "Shield", "Potion"
}

// for...in — iterate over KEYS (objects)
const stats = { hp: 100, mp: 50, str: 15 };
for (const key in stats) {
    console.log(`${key}: ${stats[key]}`); // "hp: 100", "mp: 50", "str: 15"
}

// while — when you don't know how many iterations
let hp = 50;
while (hp > 0) {
    hp -= 12;
}
```

### for...of vs for...in
| | `for...of` | `for...in` |
|--|-----------|-----------|
| Use on | Arrays, strings, iterables | Objects |
| Gets | Values | Keys |

## 🎯 Objective

Simulate a dungeon crawl with different loop types.

## Expected Output
```
=== Dungeon Map (for loop) ===
Room 1: Goblin Lair
Room 2: Empty Chamber
Room 3: Treasure Room
Room 4: Spider Den
Room 5: Boss Arena
=== Loot Collection (for...of) ===
Found: Gold Coin
Found: Silver Ring
Found: Magic Scroll
Found: Health Potion
Total items: 4
=== Hero Stats (for...in) ===
strength: 14
agility: 10
intelligence: 8
luck: 12
Stat total: 44
=== Battle Simulation (while) ===
Dragon HP: 100 — Hero attacks for 15 damage!
Dragon HP: 85 — Hero attacks for 15 damage!
Dragon HP: 70 — Hero attacks for 15 damage!
Dragon HP: 55 — Hero attacks for 15 damage!
Dragon HP: 40 — Hero attacks for 15 damage!
Dragon HP: 25 — Hero attacks for 15 damage!
Dragon HP: 10 — Hero attacks for 15 damage!
The dragon has been slain! Remaining HP: -5
Total attacks: 7
```

## 📝 Instructions

1. **for loop**: Print 5 dungeon rooms with their room number
2. **for...of**: Loop through a loot array and print each item, then the total
3. **for...in**: Loop through a stats object and print each stat, then the sum
4. **while loop**: Simulate a battle — hero does 15 damage per turn until dragon (100 HP) dies

## How to Run
```bash
node main.js
```
