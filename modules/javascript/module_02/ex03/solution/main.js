// Exercise 03 — The Time Mage (async/await) — Solution

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function assembleParty() {
	await delay(50);
	return ["Aldric", "Kael", "Luna"];
}

async function clearRoom(roomNumber) {
	const lootTable = {
		1: "Gold Chest",
		2: "Magic Scroll",
		3: "Boss Key"
	};
	await delay(50);
	return lootTable[roomNumber] || "Empty";
}

async function bossAttack(heroName, damage) {
	await delay(30);
	console.log(`${heroName} attacks for ${damage} damage!`);
	return damage;
}

async function cursedDungeon() {
	await delay(50);
	throw new Error("The dungeon collapsed! Curse too strong.");
}

async function main() {
	console.log("=== The Time Mage's Dungeon Raid ===");

	// --- Assemble Party ---
	console.log("--- Preparing the Party ---");
	console.log("Gathering heroes...");
	const party = await assembleParty();
	console.log(`Party assembled: ${party.join(", ")}`);

	// --- Clear Rooms (sequential) ---
	console.log("--- Entering Dungeon ---");
	const loot = [];
	for (let i = 1; i <= 3; i++) {
		console.log(`Entering room ${i}...`);
		const roomLoot = await clearRoom(i);
		loot.push(roomLoot);
		console.log(`Room ${i} cleared! Found: ${roomLoot}`);
	}

	// --- Boss Battle (parallel attacks) ---
	console.log("--- Boss Battle ---");
	console.log("Engaging the Dragon Lord...");

	const attacks = [
		bossAttack("Aldric", 25),
		bossAttack("Kael", 30),
		bossAttack("Luna", 35)
	];
	const damages = await Promise.all(attacks);
	const totalDamage = damages.reduce((sum, d) => sum + d, 0);
	console.log(`Total damage dealt: ${totalDamage}`);
	console.log("Dragon Lord defeated!");

	// --- Raid Summary ---
	console.log("--- Raid Summary ---");
	console.log(`Rooms cleared: ${loot.length}`);
	console.log(`Loot collected: ${loot.join(", ")}`);
	console.log(`Total damage: ${totalDamage}`);
	console.log("Raid status: Victory!");

	// --- Error Handling ---
	console.log("--- Error Handling ---");
	console.log("Attempting cursed dungeon...");
	try {
		await cursedDungeon();
	} catch (error) {
		console.log(`Raid failed: ${error.message}`);
	}
}

main();
