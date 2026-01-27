/*
**	Combat mechanics class. Methods related to combat rules.
*/

import { Game } from '../classes/game.js';

/*	Combat Class. To be instantiated by Game. The constructor receives
**	Game to be able to access the Game parameters and methods.
*/
export class Combat {
	constructor(game) {
		this.game = game;
	}

	/*
	**	attackPlayer, attacker attempts to hit a target player, if succesful, deals damage
	**	TO DO: incorporate hit or miss mechanics.
	*/
	attackPlayer(attackerId, targetId, type = 'melee') {
		const attacker = this.game.players.find(p => p.id === attackerId);
		const target = this.game.players.find(p => p.id === targetId);
		if (!attacker || !target || attacker.actionPoints <= 0) return false;
		if (this.isTargetWithinRange(attacker, target, type))
		{
			attacker.actionPoints--;
			target.hitPoints -= attacker.damagePoints;
		}
		return true;
	}

	/*
	**	Checks if target is in an adjacent cell (including diagonals) to the attacker's cell
	*/
	isTargetWithinRange(attacker, target, type = melee) {
		switch (type) 
		return ((Math.abs(attacker.position.x - target.position.x) <= 1)
				&& (Math.abs(attacker.position.y - target.position.y) <= 1));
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
				target.hitPoints -= damage;
				console.log(`${target.name} receives ${damage} points of damage, HP: ${target.hitPoints}`);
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