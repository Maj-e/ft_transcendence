/*
**	Player class, keeps track of the state of the player, Stats,
**	inventory and position in the map.
**	NO game mechanics allowed here, everything related to game rules,
**	and logic must be inside the corresponding System or Game class.
*/
import { Fighter } from '../systems/characterClasses/fighter.js'
import { Ranger } from '../systems/characterClasses/ranger.js'
import { Mage } from '../systems/characterClasses/mage.js'
import { Rogue } from '../systems/characterClasses/rogue.js'
import { Barbarian } from '../systems/characterClasses/barbarian.js'

export class Player {
	constructor(id, name, initialPosition, type = 'fighter') {
		this.id = id;
		this.name = name;
		this.position = initialPosition;
		this.defaultActionPoints = 2;
		this.actionPoints = this.defaultActionPoints;
		this.alreadyAttacked = false;
		switch (type) {
			case 'fighter':
				this.class = new Fighter();
				break ;
			case 'ranger':
				this.class = new Ranger();
				break ;
			case 'rogue':
				this.class = new Rogue();
				break ;
			case 'mage':
				this.class = new Mage();
				break ;
			case 'barbarian':
				this.class = new Barbarian();
				break ;
			default :
				this.class = new Fighter();								
		}
	}
}