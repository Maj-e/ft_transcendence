/*
**	Combat mechanics class. Methods related to combat rules.
*/

import { Game } from '../../classes/game.js';
import { attack, rollDamage, getDistance} from './mechanics.js'

/*	Combat Class. To be instantiated by Game. The constructor receives
**	Game to be able to access the Game parameters and methods.
*/
export class Combat {
	constructor(game) {
		this.game = game;
	}

	/*
	**	attackPlayer, attacker attempts to hit a target player, if succesful, deals damage
	**	Returns true or false to use in animation rendering.
	*/
	attackPlayer(attackerId, targetId, type = 'melee') {
	attackPlayer(attackerId, targetId, type = 'melee') {
		const attacker = this.game.players.find(p => p.id === attackerId);
		const target = this.game.players.find(p => p.id === targetId);

		if (!attacker || !target)
			return false;
		
		const attackerChar = attacker.class;
		const defenderChar = target.class;
		
		const weapon = attackerChar.weapon;
		
		if (!weapon)
			return false;
		
		if (attacker.actionPoints <= 0)
			return false;

		if (!this.isTargetWithinWeaponRange(attacker, target, weapon))
				return false;
		
		if (attack(attackerChar, defenderChar, weapon.attack_skill)) {

			let damage = rollDamage();
			
			switch (weapon.attack_skill) {
				case 'melee':
					damage += attackerChar.str_mod;
					break;
				case 'ranged':
					damage += attackerChar.dex_mod;
					break;
				case 'magic':
					damage += attackerChar.int_mod;
					break;
			}

			this.damagePlayers(targetId, damage);

		}

		return true;
	}

	/*
	**	Checks if target is in an adjacent cell (including diagonals) to the attacker's cell
	*/
	isTargetWithinWeaponRange(attacker, target, weapon) {
		const distance = getDistance(attacker, target);
		return distance <= weapon.range;
	}

	/*
	**	One or several players receive <damage> points of damage.
	**	Use for area attacks.
	**	TO DO: implement affected players detection instead of receiving
	**	an array of targetIds.
	*/
	damagePlayers(targetIds, damage) {
		if (!Array.isArray(targetIds)) {
			targetIds = [targetIds]; // If it's only ine ID, gets converted to Array
		}

		targetIds.forEach(id => {
			const target = this.game.players.find(p => p.id === id);
			if (target) {
				target.class.currentHP -= damage;
				console.log(`${target.name} receives ${damage} points of damage, HP: ${target.class.currentHP}`);
				target.class.currentHP -= damage;
				console.log(`${target.name} receives ${damage} points of damage, HP: ${target.class.currentHP}`);
			}
		});
	}

	/*
	**	At the end of the round, call this method to delete the dead players.
	**	Creates a new array of players, only those who are still alive.
	**	TO DO: Keep track of players who died to update their statistics.
	*/
	updateDeadPlayers() {
		const deadPlayers = this.game.players.filter(p => p.hitPoints <= 0);
		deadPlayers.forEach(p => console.log(`${p.name} died!`));
		this.game.players = this.game.players.filter(p => p.hitPoints > 0);
	}  
}