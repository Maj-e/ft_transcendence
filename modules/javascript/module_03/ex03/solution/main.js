// Exercise 03 — main.js (Solution)
// Game Engine entry point — imports Game and runs a full simulation

import { Game } from './classes/game.js';

console.log("=== Game Engine v1.0 ===");

// --- Create Game ---
console.log("--- Creating Game ---");
const game = new Game(5);
console.log(`Game created with ${game.mapSize}x${game.mapSize} map`);

// --- Add Players ---
console.log("--- Adding Players ---");
const aldric = game.addPlayer("Aldric", "fighter");
const luna = game.addPlayer("Luna", "mage");

console.log(`Added: ${aldric.name} (${aldric.class.className}) at position (${aldric.position.x},${aldric.position.y}) — HP: ${aldric.class.hp}, ATK: ${aldric.class.attack}, DEF: ${aldric.class.defense}`);
console.log(`Added: ${luna.name} (${luna.class.className}) at position (${luna.position.x},${luna.position.y}) — HP: ${luna.class.hp}, ATK: ${luna.class.attack}, DEF: ${luna.class.defense}, MP: ${luna.class.mp}`);

// --- Game State ---
console.log("--- Game State ---");
console.log(`Players in game: ${game.players.length}`);
game.players.forEach(p => {
	console.log(`Player ${p.id}: ${p.name} at (${p.position.x},${p.position.y})`);
});

// --- Movement ---
console.log("--- Movement ---");
const move1 = game.movePlayer(0, { x: 3, y: 3 });
if (move1.success) {
	console.log(`Aldric moves to (3,3) — Action Points: ${move1.ap}`);
}

const move2 = game.movePlayer(0, { x: 4, y: 3 });
if (move2.success) {
	console.log(`Aldric moves to (4,3) — Action Points: ${move2.ap}`);
}

const move3 = game.movePlayer(0, { x: 4, y: 4 });
if (!move3.success) {
	console.log(`Aldric can't move — no action points!`);
}

// --- New Turn ---
console.log("--- New Turn ---");
game.newTurn();
console.log("Action points reset!");
console.log(`Aldric AP: ${aldric.actionPoints} | Luna AP: ${luna.actionPoints}`);

// --- Combat ---
console.log("--- Combat ---");

// Aldric attacks Luna (melee)
console.log("Aldric attacks Luna!");
const atk1 = game.attack(0, 1);
console.log(`Attack: ${atk1.rawDamage} - ${atk1.defense} defense = ${atk1.actualDamage} damage`);
console.log(`Luna HP: ${atk1.remainingHp}/${atk1.maxHp}`);

// Luna casts Fireball on Aldric
console.log("Luna casts Fireball on Aldric!");
const spell = luna.class.castSpell(aldric);
if (spell.success) {
	console.log(`Fireball: ${spell.spellDamage} magic damage - ${spell.defense} defense = ${spell.damage} damage (Cost: ${spell.cost} MP)`);
	console.log(`Aldric HP: ${aldric.class.hp}/${aldric.class.maxHp} | Luna MP: ${luna.class.mp}/${luna.class.maxMp}`);
}

// --- Special Abilities ---
console.log("--- Special Abilities ---");
console.log(`Aldric: ${aldric.class.specialAbility()}`);
console.log(`Luna: ${luna.class.specialAbility()}`);

// --- Final State ---
console.log("--- Final State ---");
const aldricDef = aldric.class.defense;
const aldricBuffed = aldricDef > 14 ? " (buffed)" : "";
console.log(`Aldric — HP: ${aldric.class.hp}/${aldric.class.maxHp}, AP: ${aldric.actionPoints}, DEF: ${aldricDef}${aldricBuffed}`);
console.log(`Luna — HP: ${luna.class.hp}/${luna.class.maxHp}, AP: ${luna.actionPoints}, MP: ${luna.class.mp}/${luna.class.maxMp}`);

console.log("=== Game Over ===");
