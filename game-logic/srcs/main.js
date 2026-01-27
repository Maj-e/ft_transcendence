import { Game } from './classes/game.js';
import { map } from '../maps/empty_map.js'
import { Combat } from './systems/combat.js'
import { Fighter } from './systems/characterClasses/fighter.js'
import { Ranger } from './systems/characterClasses/ranger.js'
import { attack, rollDamage } from './systems/gameMechanics/mechanics.js'

const	game = new Game(map);

const myFighter = new Fighter();
const myRanger = new Ranger();

console.log("Fighter stats:");
console.log("STR:", myFighter.str, "Melee:", myFighter.melee, "HP:", myFighter.currentHP);
console.log("AC:", myFighter.armorClass, "Melee attack:", myFighter.meleeAttack);
console.log("Ranger stats:");
console.log("STR:", myRanger.str, "Melee:", myRanger.melee, "HP:", myRanger.currentHP);
console.log("AC:", myRanger.armorClass, "Melee attack:", myRanger.meleeAttack);

if (attack(myFighter, myRanger, 'melee')) {
	let roll = rollDamage();
	console.log("Damage dealt: ", roll);
	myRanger.currentHP -= roll;
}	

console.log("Ranger stats:");
console.log("STR:", myRanger.str, "Melee:", myRanger.melee, "HP:", myRanger.currentHP);
console.log("AC:", myRanger.armorClass, "Melee attack:", myRanger.meleeAttack);