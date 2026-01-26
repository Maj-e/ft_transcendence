import { Game } from '../classes/game.js';

export class Combat {
	constructor(game) {
		this.game = game;
	}

	// attack Player, attacker attempts to hit a target player, if succesful, deals damage
	attackPlayer(attackerId, targetId) {
		const attacker = this.game.players.find(p => p.id === attackerId);
		const target = this.game.players.find(p => p.id === targetId);
		if (!attacker || !target || attacker.actionPoints <= 0) return false;
		if (this.isTargetWithinRange(attacker, target))
		{
			attacker.actionPoints--;
			target.hitPoints -= attacker.damagePoints;
		}
		return true;
	}

	// Checks if target is in an adjacent cell (including diagonals) to the attacker's cell
	isTargetWithinRange(attacker, target) {
		return ((Math.abs(attacker.position.x - target.position.x) <= 1)
				&& (Math.abs(attacker.position.y - target.position.y) <= 1));
	}

	// One or several players receive <damage> points of damage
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

	// At the end of the round, call this method to delete the dead players
	updateDeadPlayers() {
		const deadPlayers = this.game.players.filter(p => p.hitPoints <= 0);
		deadPlayers.forEach(p => console.log(`${p.name} died!`));
		this.game.players = this.game.players.filter(p => p.hitPoints > 0);
	}  
}