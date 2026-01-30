/**
 * main.js
 * Ejemplo completo de prueba del motor con combate, talentos, buffs y spells
 */

import { Game } from './classes/game.js';
import { map } from '../maps/empty_map.js';
import { Combat } from './systems/gameMechanics/combat.js';

import { loadWeapons, getWeapon } from './systems/gameMechanics/weaponSystem.js';
import { loadTalents } from './systems/gameMechanics/talentSystem.js';
import { loadBuffs, getBuff } from './systems/gameMechanics/buffSystem.js';
import { loadSpells } from './systems/gameMechanics/spellSystem.js';

import { applyTalents } from './systems/gameMechanics/applyTalents.js';
import { applyBuffs } from './systems/gameMechanics/applyBuffs.js';
import { recomputeStats } from './systems/gameMechanics/recomputeStats.js';
import { tickBuffs } from './systems/gameMechanics/tickBuffs.js';
import { castSpell } from './systems/gameMechanics/castSpell.js';

async function main() {

	// ----------------------
	// Load data
	// ----------------------

	await loadWeapons();
	await loadTalents();
	await loadBuffs();
	await loadSpells();

	const game = new Game(map);
	const combat = new Combat(game);

	// ----------------------
	// Create players
	// ----------------------

	game.addPlayer("Chanin", "ranger");
	game.addPlayer("Hector", "fighter");
	game.addPlayer("Merlin", "mage");

	const ranger = game.players[0].class;
	const fighter = game.players[1].class;
	const mage = game.players[2].class;

	// ----------------------
	// Equip weapons
	// ----------------------

	ranger.weapon = getWeapon("bow");
	fighter.weapon = getWeapon("one_handed_sword");

	// ----------------------
	// Add talents
	// ----------------------

	ranger.addTalent("ranger_marksman");
	fighter.addTalent("fighter_power_strike");
	mage.addTalent("mage_spell_focus");

	// ----------------------
	// Learn spells
	// ----------------------

	mage.addSpell("mage_fireball");
	mage.addSpell("mage_heal");
	mage.addSpell("mage_tig");

	// ----------------------
	// Recompute stats
	// ----------------------

	recomputeStats(ranger);
	recomputeStats(fighter);
	recomputeStats(mage);

	console.log("\n--- Initial Stats ---");
	console.log("Ranger:", ranger);
	console.log("Fighter:", fighter);
	console.log("Mage:", mage);

	// ======================
	// TURN 1
	// ======================

	console.log("\n--- Turn 1 ---");

	combat.attackPlayer(0, 1);      // Ranger -> Fighter
	combat.attackPlayer(1, 0);      // Fighter -> Ranger

	console.log("\nMage casts Fireball on Fighter");
	castSpell(mage, fighter, "mage_fireball");

	tickBuffs(ranger);
	tickBuffs(fighter);
	tickBuffs(mage);

	recomputeStats(ranger);
	recomputeStats(fighter);
	recomputeStats(mage);

	console.log("\nHP after Turn 1:");
	console.log("Ranger:", ranger.currentHP);
	console.log("Fighter:", fighter.currentHP);
	console.log("Mage:", mage.currentHP);

	// ======================
	// TURN 2
	// ======================

	console.log("\n--- Turn 2 ---");

	console.log("\nMage casts Heal on Ranger");
	castSpell(mage, ranger, "mage_heal");

	console.log("\nMage casts Tig on Fighter");
	castSpell(mage, fighter, "mage_tig");

	combat.attackPlayer(0, 1);
	combat.attackPlayer(1, 0);

	tickBuffs(ranger);
	tickBuffs(fighter);
	tickBuffs(mage);

	recomputeStats(ranger);
	recomputeStats(fighter);
	recomputeStats(mage);

	console.log("\nHP after Turn 2:");
	console.log("Ranger:", ranger.currentHP);
	console.log("Fighter:", fighter.currentHP);
	console.log("Mage:", mage.currentHP);
}

main();

