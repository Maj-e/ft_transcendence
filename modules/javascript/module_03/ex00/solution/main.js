// Exercise 00 — The Hero Class (Classes) — Solution

class Hero {
	constructor(name, className, hp, attack, defense) {
		this.name = name;
		this.className = className;
		this.hp = hp;
		this.maxHp = hp;
		this.attack = attack;
		this.defense = defense;
		this.isAlive = true;
	}

	takeDamage(amount) {
		const actualDamage = Math.max(amount - this.defense, 1);
		this.hp -= actualDamage;
		if (this.hp <= 0) {
			this.hp = 0;
			this.isAlive = false;
		}
		return actualDamage;
	}

	attackTarget(target) {
		const damage = target.takeDamage(this.attack);
		console.log(`${this.name} attacks ${target.name} for ${damage} damage! (${this.attack} - ${target.defense} defense)`);
		console.log(`${target.name} HP: ${target.hp}/${target.maxHp}`);
	}

	heal(amount) {
		const oldHp = this.hp;
		this.hp = Math.min(this.hp + amount, this.maxHp);
		const healed = this.hp - oldHp;
		console.log(`${this.name} heals for ${healed} HP!`);
		console.log(`${this.name} HP: ${this.hp}/${this.maxHp}`);
	}

	get status() {
		return this.isAlive ? "Alive" : "Dead";
	}

	static createDefault() {
		return new Hero("Unknown", "Fighter", 100, 10, 8);
	}
}

// --- Create heroes ---
console.log("=== Creating Heroes ===");
const aldric = new Hero("Aldric", "Fighter", 120, 18, 12);
const luna = new Hero("Luna", "Mage", 80, 25, 6);

console.log(`Hero: ${aldric.name} (${aldric.className}) — HP: ${aldric.hp}/${aldric.maxHp}, ATK: ${aldric.attack}, DEF: ${aldric.defense}`);
console.log(`Hero: ${luna.name} (${luna.className}) — HP: ${luna.hp}/${luna.maxHp}, ATK: ${luna.attack}, DEF: ${luna.defense}`);

// --- Battle ---
console.log("=== Battle! ===");
aldric.attackTarget(luna);
luna.attackTarget(aldric);
aldric.attackTarget(luna);
luna.attackTarget(aldric);

// --- Heal ---
console.log("=== Heal ===");
luna.heal(20);

// --- Status ---
console.log("=== Status ===");
console.log(`${aldric.name}: ${aldric.status} (HP: ${aldric.hp}/${aldric.maxHp})`);
console.log(`${luna.name}: ${luna.status} (HP: ${luna.hp}/${luna.maxHp})`);

// --- Static ---
console.log("=== Static Method ===");
const defaultHero = Hero.createDefault();
console.log(`Default hero: ${defaultHero.name} (${defaultHero.className}) — HP: ${defaultHero.hp}/${defaultHero.maxHp}`);
