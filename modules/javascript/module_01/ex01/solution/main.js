// Exercise 01 — The Hero's Inventory (Objects & Destructuring) — Solution

const hero = {
	name: "Seraphina",
	class: "Mage",
	level: 7,
	hp: 85,
	maxHp: 100,
	mp: 120,
	maxMp: 120,
	weapon: { name: "Crystal Staff", damage: 22 },
	armor: { name: "Mystic Robes", defense: 8 },
	inventory: ["Mana Potion", "Scroll of Fire", "Phoenix Feather"]
};

console.log("=== Hero Profile ===");
console.log(`Name: ${hero.name}`);
console.log(`Class: ${hero.class}`);
console.log(`Level: ${hero.level}`);
console.log(`HP: ${hero.hp}/${hero.maxHp} | MP: ${hero.mp}/${hero.maxMp}`);

console.log("--- Equipment ---");
console.log(`Weapon: ${hero.weapon.name} (damage: ${hero.weapon.damage})`);
console.log(`Armor: ${hero.armor.name} (defense: ${hero.armor.defense})`);

console.log("--- Inventory ---");
console.log(`Items: ${hero.inventory.join(", ")}`);
console.log(`Item count: ${hero.inventory.length}`);

// Destructuring
const { name: heroName, level, class: heroClass } = hero;
const { weapon: { damage } } = hero;
const { inventory } = hero;

console.log("--- Destructured Stats ---");
console.log(`Hero ${heroName.toLowerCase()} is a level ${level} ${heroClass}`);
console.log(`Weapon deals ${damage} damage`);
console.log(`Has ${inventory.length} items in bag`);
