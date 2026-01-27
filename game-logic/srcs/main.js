import { Game } from './classes/game.js';
import { map } from '../maps/empty_map.js'
import { Combat } from './systems/combat.js'
import { baseClass } from './systems/baseClass.js'

const	game = new Game(map);
const	combat = new Combat(game);

const	p = new baseClass();
console.log(p.maxHP);
p.con += 2;
console.log(p.maxHP);



