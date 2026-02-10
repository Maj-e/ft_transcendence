// Exercise 02 — spell.js (Solution)
// Default export: Spell class

export default class Spell {
	constructor(name, element, damage, mpCost) {
		this.name = name;
		this.element = element;
		this.damage = damage;
		this.mpCost = mpCost;
	}

	cast() {
		if (this.element === "Holy") {
			return `Cast ${this.name}! Restores ${this.damage} HP (${this.mpCost} MP)`;
		}
		return `Cast ${this.name}! Deals ${this.damage} ${this.element} damage (${this.mpCost} MP)`;
	}

	describe() {
		if (this.element === "Holy") {
			return `${this.name} — ${this.element} (healing: ${this.damage}, cost: ${this.mpCost} MP)`;
		}
		return `${this.name} — ${this.element} (damage: ${this.damage}, cost: ${this.mpCost} MP)`;
	}
}
