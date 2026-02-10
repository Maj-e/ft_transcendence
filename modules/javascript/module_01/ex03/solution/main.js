// Exercise 03 — The Arcane Merger (Spread & Rest) — Solution

// --- Spread: Merge arrays ---
console.log("=== Spell Book Merge ===");
const fireSpells = ["Fireball", "Flame Wave"];
const iceSpells = ["Frost Bolt", "Blizzard"];
const allSpells = [...fireSpells, ...iceSpells, "Lightning Strike"];

console.log(`Fire spells: ${fireSpells.join(", ")}`);
console.log(`Ice spells: ${iceSpells.join(", ")}`);
console.log(`All spells: ${allSpells.join(", ")}`);
console.log(`Total spells: ${allSpells.length}`);

// --- Spread: Copy + merge arrays ---
console.log("=== Inventory Merge ===");
const baseInventory = ["Sword", "Shield", "Potion"];
const newLoot = ["Gold Ring", "Magic Scroll"];
const merged = [...baseInventory, ...newLoot];

console.log(`Base inventory: ${baseInventory.join(", ")}`);
console.log(`Loot: ${newLoot.join(", ")}`);
console.log(`Merged: ${merged.join(", ")}`);
console.log(`Original unchanged: ${baseInventory.join(", ")}`);

// --- Spread: Merge objects ---
console.log("=== Character Merge ===");
const baseStats = { name: "Hero", hp: 100, mp: 50 };
const buffs = { hp: 150, str: 20 };
const mergedStats = { ...baseStats, ...buffs };

console.log(`Base: ${JSON.stringify(baseStats)}`);
console.log(`Buffs: ${JSON.stringify(buffs)}`);
console.log(`Merged: ${JSON.stringify(mergedStats)}`);

// --- Rest: Collect arguments ---
console.log("=== Rest Operator ===");

function sumDamage(...damages) {
	return damages.reduce((sum, d) => sum + d, 0);
}
console.log(`Sum of all damage: ${sumDamage(10, 15, 8, 12, 10)}`);

// Rest with destructuring
const partyNames = ["Aldric", "Kael", "Luna", "Bran", "Zara"];
const [first, second, ...rest] = partyNames;
console.log(`First: ${first}, Second: ${second}, Rest: ${rest.join(", ")}`);

// --- Practical: Party buff function ---
console.log("=== Practical: Party Buff ===");

function buffParty(amount, ...heroes) {
	heroes.forEach(hero => {
		hero.hp += amount;
		console.log(`${hero.name}: HP ${hero.hp} (buffed +${amount})`);
	});
}

const party = [
	{ name: "Aldric", hp: 100 },
	{ name: "Kael", hp: 100 },
	{ name: "Luna", hp: 100 }
];

buffParty(10, ...party);
