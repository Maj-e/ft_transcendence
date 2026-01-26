import { Game } from './classes/game.js';
import { map } from '../maps/empty_map.js'
import { Combat } from './systems/combat.js'

const game = new Game(map);
const combat = new Combat(game);

game.addPlayer('Alice');
game.addPlayer('Bob');
game.addPlayer('Bobby');
game.addPlayer('Robert');
game.addPlayer('Robbie');

console.log(game.players);
game.movePlayer(0, {x: 0, y: 0});
game.movePlayer(1, {x: 1, y: 1});
game.movePlayer(0, {x: 10, y: 10});
combat.attackPlayer(0, 1);
combat.updateDeadPlayers();
console.log(game.players);

