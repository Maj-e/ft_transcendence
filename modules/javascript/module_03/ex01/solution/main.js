// Exercise 01 — The Class Hierarchy (Inheritance) — Solution

class Character {
	constructor(name, className, hp, attack, defense) {
		this.name = name;
		this.className = className;
		this.hp = hp;
		this.attack = attack;
		this.defense = defense;
	}

	describe() {
		return `${this.name} the ${this.className} — HP: ${this.hp}, ATK: ${this.attack}, DEF: ${this.defense}`;
	}

	specialAttack() {
		return `${this.name} does nothing special.`;
	}
}

class Fighter extends Character {
	constructor(name, hp, attack, defense) {
		super(name, "Fighter", hp, attack, defense);
	}

	specialAttack() {
		const damage = Math.floor(this.attack * 1.5);
		return `Shield Bash! Stuns enemy and deals ${damage} damage`;
	}
}

class Mage extends Character {
	constructor(name, hp, attack, defense, mp) {
		super(name, "Mage", hp, attack, defense);
		this.mp = mp;
	}

	describe() {
		return `${super.describe()}, MP: ${this.mp}`;
	}

	specialAttack() {
		const cost = 25;
		if (this.mp < cost) {
			return `Not enough mana! (${this.mp}/${cost} MP)`;
		}
		this.mp -= cost;
		const damage = this.attack * 3;
		return `Fireball! Costs ${cost} MP, deals ${damage} magic damage (MP left: ${this.mp})`;
	}
}

class Ranger extends Character {
	constructor(name, hp, attack, defense, arrows) {
		super(name, "Ranger", hp, attack, defense);
		this.arrows = arrows;
	}

	describe() {
		return `${super.describe()}, Arrows: ${this.arrows}`;
	}

	specialAttack() {
		const arrowCount = 3;
		if (this.arrows < arrowCount) {
			return `Not enough arrows! (${this.arrows}/${arrowCount})`;
		}
		this.arrows -= arrowCount;
		const damage = this.attack * arrowCount;
		return `Volley! Fires ${arrowCount} arrows for ${damage} total damage (Arrows left: ${this.arrows})`;
	}
}

// --- Create characters ---
console.log("=== Character Classes ===");

const aldric = new Fighter("Aldric", 120, 18, 14);
const luna = new Mage("Luna", 80, 12, 6, 100);
const swift = new Ranger("Swift", 95, 15, 8, 20);

console.log("--- Fighter ---");
console.log(aldric.describe());
console.log(`Special: ${aldric.specialAttack()}`);

console.log("--- Mage ---");
console.log(luna.describe());
console.log(`Special: ${luna.specialAttack()}`);

console.log("--- Ranger ---");
console.log(swift.describe());
console.log(`Special: ${swift.specialAttack()}`);

// --- Inheritance check ---
console.log("--- Inheritance Check ---");
console.log(`Is Aldric a Fighter? ${aldric instanceof Fighter}`);
console.log(`Is Aldric a Character? ${aldric instanceof Character}`);
console.log(`Is Luna a Fighter? ${luna instanceof Fighter}`);

// --- Polymorphism ---
console.log("=== Polymorphism ===");
const party = [aldric, luna, swift];
party.forEach(member => {
	console.log(`${member.name} uses: ${member.specialAttack()}`);
});
