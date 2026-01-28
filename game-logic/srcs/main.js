import { Game } from './classes/game.js'
import { map } from '../maps/empty_map.js'
import { Combat } from './systems/gameMechanics/combat.js'
import { loadWeapons, getWeapon } from './systems/gameMechanics/weaponSystem.js';


const	game = new Game(map);
const   combat = new Combat(game);

await loadWeapons();

game.addPlayer('Chanin', 'ranger');
game.players[0].class.weapon = getWeapon("bow");
console.log(game.players[0].class.weapon);
game.addPlayer('Hector', 'fighter');

console.log(game.players[0]);
console.log(game.players[1]);
combat.attackPlayer(0, 1);
combat.attackPlayer(0, 1);

