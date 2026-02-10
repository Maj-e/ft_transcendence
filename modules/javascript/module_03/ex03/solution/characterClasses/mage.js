// Exercise 03 — characterClasses/mage.js (Solution)

export class Mage {
	constructor() {
		this.hp = 80;
		this.maxHp = 80;
		this.attack = 12;
		this.defense = 6;
		this.mp = 100;
		this.maxMp = 100;
		this.className = "Mage";
	}

	specialAbility() {
		const cost = 25;
		if (this.mp < cost) {
			return `Not enough mana! (${this.mp}/${cost})`;
		}
		this.mp -= cost;
		const damage = this.attack * 3;
		return `Fireball! ${damage} magic damage (MP: ${this.mp + cost} → ${this.mp})`;
	}

	castSpell(targetPlayer) {
		const cost = 25;
		if (this.mp < cost) {
			return { success: false, message: "Not enough mana!" };
		}
		this.mp -= cost;
		const spellDamage = this.attack * 3;
		const actualDamage = Math.max(spellDamage - targetPlayer.class.defense, 1);
		targetPlayer.class.hp -= actualDamage;
		return {
			success: true,
			damage: actualDamage,
			spellDamage,
			defense: targetPlayer.class.defense,
			cost
		};
	}
}
