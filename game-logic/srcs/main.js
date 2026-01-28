import { Game } from './classes/game.js'
import { map } from '../maps/empty_map.js'
import { attack, rollDamage } from './systems/gameMechanics/mechanics.js'
import { Player } from './classes/player.js'
import { Combat } from './systems/gameMechanics/combat.js'

const	game = new Game(map);
const   combat = new Combat(game);

game.addPlayer('Hector', 'ranger');
game.addPlayer('Chanin', 'mage');

console.log(game.players[0]);
console.log(game.players[1]);
combat.attackPlayer(0, 1, 'melee');
combat.attackPlayer(0, 1, 'ranged');

