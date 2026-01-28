import { Game } from './classes/game.js'
import { map } from '../maps/empty_map.js'
import { Combat } from './systems/gameMechanics/combat.js'
import { loadWeapons } from './systems/gameMechanics/weaponSystem.js';


const	game = new Game(map);
const   combat = new Combat(game);

await loadWeapons();

