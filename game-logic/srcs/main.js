import { Game } from './classes/game.js'
import { map } from '../maps/empty_map.js'
import { attack, rollDamage } from './systems/gameMechanics/mechanics.js'
import { Player } from './classes/player.js'

const	game = new Game(map);

game.addPlayer('Hector', 'mage');

console.log(game.players[0].name);
console.log(game.players[0].class.currentHP);
