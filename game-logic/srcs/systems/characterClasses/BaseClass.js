/*
** Base Player Character Class.
** Shared atributes and skills across all game classes
*/

export class BaseClass {
	constructor() {
		//	Stats
		this.str = 5;	// Strength
		this.dex = 5;	// Dexterity
		this.int = 5;	// Intelligence
		this.con = 5;	// Constitution
		
		//	Skills
		this.melee = 0;	// Melee combat modifer
		this.ranged = 0;	// Ranged combat modifier
		this.magic = 0;	//	Magic use modifier
		
		//	Mechanics stats
		// this.actionPoints = 0;	// Action Points
		// this.magicPoints = 0;	// Magic Points

		//	Weapons
		this.weapon = null;

		// Talents
		this.talents = [];

		// Buffs
		this.buffs = [];
	}

	//	Modifiers
	get	str_mod() { return this.str - 5; }
	get	dex_mod() { return this.dex - 5; }
	get	int_mod() { return this.int - 5; }
	get	con_mod() { return this.con - 5; }

	//	Derived live
	get	armorClass() {
		return 10 + this.dex_mod;
	}

	get	initiative() {
		return this.dex_mod;
	}

	get	movement() {
		return 6 + this.dex_mod;
	}

	get	maxHP() {
		return 15 + (this.con * 2);
	}

	get currentHP() {
		return this._currentHP ?? this.maxHP;
	}

	set currentHP(value) {
		this._currentHP = value;
	}

	get	meleeAttack() {
		return this.melee + this.str_mod;
	}

	get	rangedAttack() {
		return this.ranged + this.dex_mod;
	}

	get	magicAttack() {
		return this.magic + this.int_mod;
	}

	addTalent(talentId) {
		this.talents.push(talentId);
	}

	addBuff(buffId, duration) {
		this.buffs.push({
			id: buffId,
			remaing: duration
		});
	}
}