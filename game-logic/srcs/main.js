import { Game } from './classes/game.js';
import { map } from '../maps/empty_map.js'
import { Combat } from './systems/combat.js'
import { Fighter } from './systems/characterClasses/fighter.js'

const	game = new Game(map);
const	combat = new Combat(game);

const myFighter = new Fighter();

console.log("Fighter stats:");
console.log("STR:", myFighter.str, "Melee:", myFighter.melee, "HP:", myFighter.currentHP);
console.log("AC:", myFighter.armorClass, "Melee attack:", myFighter.meleeAttack);
