export class Player {
	constructor(id, name, initialPosition, gameClass) {
		this.id = id;
		this.name = name;
		this.gameClass = gameClass;
		this.position = initialPosition;
		this.hitPoints = 100;
		this.damagePoints = 150;
		this.strength = 10;
		this.dexterity = 10;
		this.intelligence = 10;
		this.constitution = 10;
		this.defaultActionPoints = 2;
		this.actionPoints = this.defaultActionPoints;
		this.alreadyAttacked = false;
	}
}