// Exercise 00 — The Blacksmith's Forge (Functions) — Solution

// Function declaration
function craftWeapon(name, damage) {
	return { name, damage, durability: 100 };
}

// Arrow functions
const enhanceWeapon = (weapon, bonus) => ({
	...weapon,
	damage: weapon.damage + bonus
});

const calculateHit = (damage, critMultiplier = 2) => damage * critMultiplier;

const forgeSummary = (weapons) => {
	const totalDamage = weapons.reduce((sum, w) => sum + w.damage, 0);
	return {
		count: weapons.length,
		totalDamage,
		avgDamage: totalDamage / weapons.length
	};
};

// --- Crafting ---
console.log("=== The Blacksmith's Forge ===");
console.log("--- Crafting ---");

const sword = craftWeapon("Iron Sword", 15);
const axe = craftWeapon("Steel Axe", 22);

console.log(`Crafted: ${sword.name} (damage: ${sword.damage}, durability: ${sword.durability})`);
console.log(`Crafted: ${axe.name} (damage: ${axe.damage}, durability: ${axe.durability})`);

// --- Enhancing ---
console.log("--- Enhancing ---");
const bonus = 4;
const enhancedSword = enhanceWeapon(sword, bonus);
const enhancedAxe = enhanceWeapon(axe, bonus);

console.log(`Enhanced ${sword.name}: damage ${sword.damage} → ${enhancedSword.damage} (+${bonus} bonus)`);
console.log(`Enhanced ${axe.name}: damage ${axe.damage} → ${enhancedAxe.damage} (+${bonus} bonus)`);

// --- Critical Hit Calculator ---
console.log("--- Critical Hit Calculator ---");
console.log(`${enhancedSword.name} normal hit: ${calculateHit(enhancedSword.damage, 1)}`);
console.log(`${enhancedSword.name} critical hit: ${calculateHit(enhancedSword.damage)}`);
console.log(`${enhancedAxe.name} normal hit: ${calculateHit(enhancedAxe.damage, 1)}`);
console.log(`${enhancedAxe.name} critical hit: ${calculateHit(enhancedAxe.damage, 3)}`);

// --- Summary ---
console.log("--- Forge Summary ---");
const summary = forgeSummary([enhancedSword, enhancedAxe]);
console.log(`Weapons forged: ${summary.count}`);
console.log(`Total damage output: ${summary.totalDamage}`);
console.log(`Average damage: ${summary.avgDamage}`);
