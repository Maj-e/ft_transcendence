/**
 * Example file demonstrating game mechanics and weapon system usage.
 * This file can be used for manual testing and development.
 * 
 * To use this file:
 * 1. Temporarily replace the import in index.html from './srcs/main.js' to './srcs/example.js'
 * 2. Run the dev server: npm run dev
 * 3. Open your browser console to see the output
 * 4. Remember to revert index.html back to main.js when done testing
 */

import { Game } from './classes/game.js'
import { map } from '../maps/empty_map.js'
import { Combat } from './systems/gameMechanics/combat.js'
import { loadWeapons, getWeapon } from './systems/gameMechanics/weaponSystem.js';
import { loadTalents } from "./systems/gameMechanics/talentSystem.js"
import { applyTalents } from './systems/gameMechanics/applyTalents.js';

const game = new Game(map);
const combat = new Combat(game);

await loadWeapons();
await loadTalents();

// Example: Create players with different classes
game.addPlayer('Chanin', 'ranger');
game.players[0].class.weapon = getWeapon("bow");
game.players[0].class.addTalent("ranger_marksman");
applyTalents(game.players[0].class);
console.log('Player 0 weapon:', game.players[0].class.weapon);

game.addPlayer('Hector', 'fighter');

// Display player information
console.log('Player 0:', game.players[0]);
console.log('Player 1:', game.players[1]);

// Example: Perform attacks
console.log('\n--- Combat Example ---');
combat.attackPlayer(0, 1);
combat.attackPlayer(0, 1);
console.log(game.players[0].class.ranged);
