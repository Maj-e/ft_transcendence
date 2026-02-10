// Exercise 03 — classes/game.js (Solution)
// Mirrors the real: backend/game-logic/srcs/classes/game.js

import { Player } from './player.js';

export class Game {
	constructor(mapSize) {
		this.players = [];
		this.maxId = 0;
		this.mapSize = mapSize;
		this.map = Array.from({ length: mapSize }, () => Array(mapSize).fill(0));
	}

	generateRandomPosition() {
		return {
			x: Math.floor(Math.random() * this.mapSize),
			y: Math.floor(Math.random() * this.mapSize)
		};
	}

	addPlayer(name, type) {
		const position = this.generateRandomPosition();
		const player = new Player(this.maxId, name, position, type);
		this.players.push(player);
		this.maxId++;
		return player;
	}

	getPlayer(id) {
		return this.players.find(p => p.id === id);
	}

	movePlayer(playerId, targetPosition) {
		// Validate map limits
		if (targetPosition.x < 0 || targetPosition.x >= this.mapSize ||
			targetPosition.y < 0 || targetPosition.y >= this.mapSize) {
			return { success: false, reason: "Out of bounds" };
		}

		const player = this.getPlayer(playerId);
		if (!player) {
			return { success: false, reason: "Player not found" };
		}

		if (player.actionPoints <= 0) {
			return { success: false, reason: "No action points" };
		}

		player.position = targetPosition;
		player.actionPoints--;
		return { success: true, ap: player.actionPoints };
	}

	newTurn() {
		this.players.forEach(p => {
			p.actionPoints = p.defaultActionPoints;
		});
	}

	attack(attackerId, targetId) {
		const attacker = this.getPlayer(attackerId);
		const target = this.getPlayer(targetId);

		if (!attacker || !target) {
			return { success: false, reason: "Player not found" };
		}

		const rawDamage = attacker.class.attack;
		const actualDamage = Math.max(rawDamage - target.class.defense, 1);
		target.class.hp -= actualDamage;

		return {
			success: true,
			rawDamage,
			defense: target.class.defense,
			actualDamage,
			remainingHp: target.class.hp,
			maxHp: target.class.maxHp
		};
	}
}
