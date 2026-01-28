/**
 * main.js
 * Ejemplo completo de prueba del motor de combate con talentos y buffs
 */

import { Game } from './classes/game.js';
import { map } from '../maps/empty_map.js';
import { Combat } from './systems/gameMechanics/combat.js';

import { loadWeapons, getWeapon } from './systems/gameMechanics/weaponSystem.js';
import { loadTalents, getTalent } from './systems/gameMechanics/talentSystem.js';
import { loadBuffs, getBuff } from './systems/gameMechanics/buffSystem.js';
import { applyTalents } from './systems/gameMechanics/applyTalents.js';
import { applyBuffs } from './systems/gameMechanics/applyBuffs.js';
import { recomputeStats } from './systems/gameMechanics/recomputeStats.js';
import { tickBuffs } from './systems/gameMechanics/tickBuffs.js';

async function main() {
    // Inicialización
    await loadWeapons();
    await loadTalents();
    await loadBuffs();

    const game = new Game(map);
    const combat = new Combat(game);

    // --- Crear jugadores ---
    game.addPlayer('Chanin', 'ranger');
    game.addPlayer('Hector', 'fighter'); // Cambiado a fighter

    const ranger = game.players[0].class;
    const fighter = game.players[1].class;

    // --- Equipar armas ---
    ranger.weapon = getWeapon("bow");
    fighter.weapon = getWeapon("one_handed_sword");

    console.log('Initial weapons:');
    console.log('Ranger:', ranger.weapon);
    console.log('Fighter:', fighter.weapon);

    // --- Añadir talentos ---
    ranger.addTalent("ranger_marksman");
    fighter.addTalent("fighter_power_strike");

    // --- Añadir buffs ---
    ranger.addBuff("haste", getBuff("haste").duration);          
    fighter.addBuff("strength_potion", getBuff("strength_potion").duration);

    // --- Recalcular stats ---
    recomputeStats(ranger);
    recomputeStats(fighter);

    console.log('\nStats after talents and buffs:');
    console.log('Ranger:', {
        str: ranger.str,
        dex: ranger.dex,
        ranged: ranger.ranged,
        melee: ranger.melee
    });
    console.log('Fighter:', {
        str: fighter.str,
        dex: fighter.dex,
        melee: fighter.melee,
        ranged: fighter.ranged
    });

    // --- Simulación de turnos ---
    console.log('\n--- Turn 1 ---');
    combat.attackPlayer(0, 1); // Ranger -> Fighter
    combat.attackPlayer(1, 0); // Fighter -> Ranger

    tickBuffs(ranger);
    tickBuffs(fighter);
    recomputeStats(ranger);
    recomputeStats(fighter);

    console.log('\nStats after Turn 1:');
    console.log('Ranger:', { str: ranger.str, dex: ranger.dex, ranged: ranger.ranged });
    console.log('Fighter:', { str: fighter.str, melee: fighter.melee });

    // --- Turno 2 ---
    console.log('\n--- Turn 2 ---');
    combat.attackPlayer(0, 1);
    combat.attackPlayer(1, 0);

    tickBuffs(ranger);
    tickBuffs(fighter);
    recomputeStats(ranger);
    recomputeStats(fighter);

    console.log('\nStats after Turn 2:');
    console.log('Ranger:', { str: ranger.str, dex: ranger.dex, ranged: ranger.ranged });
    console.log('Fighter:', { str: fighter.str, melee: fighter.melee });

    console.log('\n--- Current HP ---');
    console.log('Ranger HP:', ranger.currentHP);
    console.log('Fighter HP:', fighter.currentHP);
}

main();
