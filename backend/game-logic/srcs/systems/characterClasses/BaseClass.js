/*
** Base Player Character Class.
** Shared atributes and skills across all game classes
*/

import { getWeapon } from '../gameMechanics/weaponSystem.js';

export default class BaseClass {
	constructor(name) {
		this._playername = name;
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
		this.currentHP = this.maxHP;
		this.actionPoints = 2;	// Action Points
		this.magicPoints = 10;	// Magic Points
		this.hasMoved = false;	// Indicates if the character has moved during their turn
		this.hasCommitted = false;	// Indicates if the character has used their main action (attack/spell)
		this.bonusActions = 0;	// Number of bonus actions available from talents
		this.inventory = [];

		// Talents
		this.talents = [];

		// Buffs
		this.buffs = [];

		// Spells
		this.spells = [];
		this.cooldowns = {};

		//	Flag for character death
		this.isDead = false;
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
		return this._currentHP;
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

	get name() { return this._playername ?? "Unknown"; }

	get currentWeapon() {
		return this.weapon;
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

	addSpell(id) {
		this.spells.push(id);
	}

	takeDamage(amount) {
		if (amount < 0)
			amount = 0;

		this.currentHP -= amount;

		if (this.currentHP <= 0) {
			this.currentHP = 0;
			this.isDead = true;  // Mark character as dead
		}
	}

	heal(amount) {
		if (amount < 0)
			amount = 0;

		this.currentHP += amount;

		if (this.currentHP > this.maxHP)
			this.currentHP = this.maxHP;
	}

	equipWeapon(weaponId) {
		// Verify weapon is in inventory
		if (!this.inventory.includes(weaponId)) {
			return { success: false, message: "Weapon not in inventory" };
		}
		
		// Get weapon data
		try {
			const weaponData = getWeapon(weaponId);
			this.weapon = weaponData;
			return { success: true, message: "Weapon equipped", weapon: weaponData };
		} catch (error) {
			return { success: false, message: error.message };
		}
	}
}

export { BaseClass };