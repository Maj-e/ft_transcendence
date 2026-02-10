// Exercise 01 — The Quest Board (Callbacks) — Solution

// --- Callback-based quest function ---
function startQuest(questName, onComplete) {
	console.log(`Starting quest: ${questName}...`);
	onComplete();
}

console.log("=== The Quest Board ===");

// Quest 1 — gold + XP reward callback
console.log("--- Quest 1: Slay the Goblin ---");
startQuest("Slay the Goblin", () => {
	console.log("Quest complete! Reward: 50 gold, 100 XP");
});

// Quest 2 — item reward callback
console.log("--- Quest 2: Find the Artifact ---");
startQuest("Find the Artifact", () => {
	console.log("Quest complete! Reward: Magic Ring");
});

// --- Process quest with risk callback ---
console.log("--- Custom Quest Processing ---");

function processQuest(quest, riskCallback) {
	console.log(`Processing: ${quest.name}`);
	const result = riskCallback(quest);
	console.log(`Adjusted reward: ${result} gold`);
}

const escortQuest = { name: "Escort the Merchant", baseReward: 50, risk: "medium" };

processQuest(escortQuest, (quest) => {
	const multipliers = { low: 1, medium: 1.5, high: 2.5 };
	const multiplier = multipliers[quest.risk];
	console.log(`Risk level: ${quest.risk.charAt(0).toUpperCase() + quest.risk.slice(1)}`);
	console.log(`Difficulty multiplier: ${multiplier}`);
	return quest.baseReward * multiplier;
});

// --- Array methods with callbacks ---
console.log("--- Array Callbacks ---");

const heroes = [
	{ name: "Aldric", level: 3, power: 35 },
	{ name: "Kael", level: 7, power: 60 },
	{ name: "Luna", level: 5, power: 48 }
];

// map callback — get names
const heroNames = heroes.map(h => h.name);
console.log(`Heroes: ${heroNames.join(", ")}`);

// filter callback — strong heroes (power > 40)
const strongHeroes = heroes.filter(h => h.power > 40);
console.log(`Strong heroes: ${strongHeroes.map(h => h.name).join(", ")}`);

// map callback — formatted summary
const heroSummary = heroes.map(h => `${h.name}(Lv${h.level})`);
console.log(`Hero summary: ${heroSummary.join(", ")}`);
