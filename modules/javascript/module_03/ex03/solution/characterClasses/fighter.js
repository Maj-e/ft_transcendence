// Exercise 03 — characterClasses/fighter.js (Solution)

export class Fighter {
	constructor() {
		this.hp = 120;
		this.maxHp = 120;
		this.attack = 18;
		this.defense = 14;
		this.className = "Fighter";
	}

	specialAbility() {
		this.defense *= 2;
		return `Shield Wall! Defense doubled to ${this.defense} for this turn`;
	}
}
