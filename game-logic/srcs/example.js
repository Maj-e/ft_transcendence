/**
 * Example file demonstrating game mechanics and weapon system usage.
 * This file can be used for manual testing and development.
 */

import { Game } from './classes/game.js'
import { map } from '../maps/empty_map.js'
import { Combat } from './systems/gameMechanics/combat.js'
import { loadWeapons, getWeapon } from './systems/gameMechanics/weaponSystem.js';


const game = new Game(map);
const combat = new Combat(game);

await loadWeapons();

// Example: Create players with different classes
game.addPlayer('Chanin', 'ranger');
game.players[0].class.weapon = getWeapon("bow");
console.log('Player 0 weapon:', game.players[0].class.weapon);

game.addPlayer('Hector', 'fighter');

// Display player information
console.log('Player 0:', game.players[0]);
console.log('Player 1:', game.players[1]);

// Example: Perform attacks
console.log('\n--- Combat Example ---');
combat.attackPlayer(0, 1);
combat.attackPlayer(0, 1);
