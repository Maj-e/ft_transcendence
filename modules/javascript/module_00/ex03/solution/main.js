// Exercise 03 — The Gatekeeper's Challenge (Conditionals) — Solution

const name = "Kael";
const level = 5;
const hp = 80;
const maxHp = 120;
const mp = 45;

console.log("=== The Gatekeeper's Challenge ===");
console.log(`Hero: ${name} (Level ${level})`);
console.log(`HP: ${hp}/${maxHp} | MP: ${mp}`);

// --- Level Check (if/else if/else) ---
console.log("--- Access Check ---");
let levelStatus;
if (level >= 10) {
	levelStatus = "Legendary";
} else if (level >= 5) {
	levelStatus = "Worthy";
} else if (level >= 3) {
	levelStatus = "Apprentice";
} else {
	levelStatus = "Too weak";
}
console.log(`Level check: ${levelStatus}`);

// --- HP Status ---
let hpStatus;
if (hp === maxHp) {
	hpStatus = "Full health";
} else if (hp > maxHp * 0.5) {
	hpStatus = "Healthy";
} else if (hp > 0) {
	hpStatus = "Injured";
} else {
	hpStatus = "Dead";
}
console.log(`HP status: ${hpStatus}`);

// --- MP Status ---
const mpStatus = mp > 0 ? "Has mana" : "No mana";
console.log(`MP status: ${mpStatus}`);

// --- Dungeon Tier ---
console.log("--- Dungeon Assignment ---");
let dungeonTier;
if (level >= 10) {
	dungeonTier = "Gold";
} else if (level >= 5) {
	dungeonTier = "Silver";
} else {
	dungeonTier = "Bronze";
}
console.log(`Dungeon tier: ${dungeonTier}`);

const canEnterBoss = level >= 10 && hp === maxHp;
console.log(`Can enter boss room: ${canEnterBoss ? "Yes" : "No"}`);

// --- Ternary Examples ---
console.log("--- Ternary Examples ---");
console.log(`Alive? ${hp > 0 ? "Yes" : "No"}`);
console.log(`Power level: ${level >= 10 ? "High" : level >= 5 ? "Medium" : "Low"}`);
console.log(`Battle cry: ${hp > maxHp * 0.5 ? "For glory!" : "I need healing..."}`);
