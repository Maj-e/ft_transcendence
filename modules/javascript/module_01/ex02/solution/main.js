// Exercise 02 — Dungeon Crawler (Loops) — Solution

const rooms = ["Goblin Lair", "Empty Chamber", "Treasure Room", "Spider Den", "Boss Arena"];

console.log("=== Dungeon Map (for loop) ===");
for (let i = 0; i < rooms.length; i++) {
	console.log(`Room ${i + 1}: ${rooms[i]}`);
}

const loot = ["Gold Coin", "Silver Ring", "Magic Scroll", "Health Potion"];

console.log("=== Loot Collection (for...of) ===");
let itemCount = 0;
for (const item of loot) {
	console.log(`Found: ${item}`);
	itemCount++;
}
console.log(`Total items: ${itemCount}`);

const stats = { strength: 14, agility: 10, intelligence: 8, luck: 12 };

console.log("=== Hero Stats (for...in) ===");
let statTotal = 0;
for (const key in stats) {
	console.log(`${key}: ${stats[key]}`);
	statTotal += stats[key];
}
console.log(`Stat total: ${statTotal}`);

console.log("=== Battle Simulation (while) ===");
let dragonHp = 100;
const heroDamage = 15;
let attacks = 0;

while (dragonHp > 0) {
	console.log(`Dragon HP: ${dragonHp} — Hero attacks for ${heroDamage} damage!`);
	dragonHp -= heroDamage;
	attacks++;
}
console.log(`The dragon has been slain! Remaining HP: ${dragonHp}`);
console.log(`Total attacks: ${attacks}`);
