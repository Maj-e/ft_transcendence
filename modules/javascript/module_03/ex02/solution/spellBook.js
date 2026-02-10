// Exercise 02 — spellBook.js (Solution)
// Named exports: SpellBook class + MAX_SPELLS constant

export const MAX_SPELLS = 10;

export class SpellBook {
	constructor(name) {
		this.name = name;
		this.spells = [];
	}

	addSpell(spell) {
		if (this.spells.length >= MAX_SPELLS) {
			console.log(`Spell book is full! (max: ${MAX_SPELLS})`);
			return false;
		}
		this.spells.push(spell);
		return true;
	}

	castAll() {
		this.spells.forEach(spell => {
			console.log(spell.cast());
		});
	}

	getStats() {
		const totalMpCost = this.spells.reduce((sum, s) => sum + s.mpCost, 0);
		const maxDamageSpell = this.spells.reduce((max, s) =>
			s.damage > max.damage ? s : max, this.spells[0]);
		return {
			totalSpells: this.spells.length,
			maxDamageSpell: maxDamageSpell.name,
			maxDamage: maxDamageSpell.damage,
			totalMpCost
		};
	}
}
