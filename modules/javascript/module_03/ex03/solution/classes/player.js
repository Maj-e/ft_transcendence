// Exercise 03 — classes/player.js (Solution)
// Mirrors the real: backend/game-logic/srcs/classes/player.js

import { Fighter } from '../characterClasses/fighter.js';
import { Mage } from '../characterClasses/mage.js';

export class Player {
	constructor(id, name, position, type = 'fighter') {
		this.id = id;
		this.name = name;
		this.position = position;
		this.defaultActionPoints = 2;
		this.actionPoints = this.defaultActionPoints;

		switch (type) {
			case 'fighter':
				this.class = new Fighter();
				break;
			case 'mage':
				this.class = new Mage();
				break;
			default:
				this.class = new Fighter();
		}
	}
}
