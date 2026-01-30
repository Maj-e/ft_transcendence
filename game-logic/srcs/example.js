/**
 * main.js
 * Ejemplo completo de prueba del sistema de spells
 */

import { Game } from './classes/game.js';
import { map } from '../maps/empty_map.js';
import { Combat } from './systems/gameMechanics/combat.js';
import { loadSpells, getSpell } from './systems/gameMechanics/spellSystem.js';
import { castSpell } from './systems/gameMechanics/castSpell.js';
import { recomputeStats } from './systems/gameMechanics/recomputeStats.js';

async function main() {
    // --- Cargar spells ---
    await loadSpells();

    // --- Crear juego y combate ---
    const game = new Game(map);
    const combat = new Combat(game);

    // --- Crear jugadores ---
    game.addPlayer('Gandalf', 'mage');
    game.addPlayer('Aragorn', 'fighter');

    const mage = game.players[0].class;
    const fighter = game.players[1].class;

    // --- Añadir hechizos al mago ---
    mage.addSpell("mage_fireball");
    mage.addSpell("mage_heal");
    mage.addSpell("mage_blindness");

    // --- Stats iniciales ---
    console.log("\n=== Initial Stats ===");
    console.log("Mage HP:", mage.currentHP, "MP:", mage.magicPoints);
    console.log("Fighter HP:", fighter.currentHP);

    // --- Recompute stats (si hay talentos o buffs activos) ---
    recomputeStats(mage);
    recomputeStats(fighter);

    console.log("\n=== Turn 1: Mage casts Fireball on Fighter ===");
    let log = castSpell(mage, [fighter], "mage_fireball");
    console.log(log);
    console.log("Fighter HP after Fireball:", fighter.currentHP);

    console.log("\n=== Turn 2: Mage casts Heal on self ===");
    log = castSpell(mage, mage, "mage_heal");
    console.log(log);
    console.log("Mage HP after Heal:", mage.currentHP);

    console.log("\n=== Turn 3: Mage casts Blindness on Fighter ===");
    log = castSpell(mage, fighter, "mage_blindness");
    console.log(log);

    // --- Estado final ---
    console.log("\n=== Final Stats ===");
    console.log("Mage:", {
        HP: mage.currentHP,
        MP: mage.magicPoints,
        AP: mage.actionPoints
    });
    console.log("Fighter:", {
        HP: fighter.currentHP,
        AP: fighter.actionPoints
    });
}

main();
