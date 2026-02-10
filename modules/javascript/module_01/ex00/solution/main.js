// Exercise 00 — The Party Roster (Arrays) — Solution

const heroes = ["Aldric", "Kael", "Luna", "Bran"];
const powers = [45, 38, 52, 29];

console.log("=== Party Roster ===");
console.log(`Party members: ${heroes.join(", ")}`);
console.log(`Party size: ${heroes.length}`);

console.log("--- Power Levels ---");
heroes.forEach((hero, i) => {
	console.log(`${hero}: ★${powers[i]}`);
});

console.log("--- Analysis ---");

// map — boost all powers by 10
const boostedPowers = powers.map(p => p + 10);
console.log(`Boosted powers: ${boostedPowers.join(", ")}`);

// filter — heroes with power > 40
const strongHeroes = heroes.filter((_, i) => powers[i] > 40);
console.log(`Strong heroes (power > 40): ${strongHeroes.join(", ")}`);

// find strongest
let maxPower = 0;
let strongestHero = "";
heroes.forEach((hero, i) => {
	if (powers[i] > maxPower) {
		maxPower = powers[i];
		strongestHero = hero;
	}
});
console.log(`Strongest hero: ${strongestHero} (power: ${maxPower})`);

// total and average
const totalPower = powers.reduce((sum, p) => sum + p, 0);
const avgPower = Math.floor(totalPower / powers.length);
console.log(`Total party power: ${totalPower}`);
console.log(`Average power: ${avgPower}`);
