/*
** Base Player Character Class.
** Shared atributes and skills across all game classes
*/
//import { Stats } from "../../../models/Character";
import { getWeapon } from '../gameMechanics/weaponSystem.js';

export default class BaseClass {
	constructor(name) {
		this._playername = name;

		this.className = "";
		//	Stats
		this.str = 5;	// Strength
		this.dex = 5;	// Dexterity
		this.int = 5;	// Intelligence
		this.con = 5;	// Constitution

		this.bonuses = {
			str: 0,
			dex: 0,
			int: 0,
			con: 0,
			melee: 0,
			ranged: 0,
			magic: 0,
			armor: 0,
			movement: 0,
			hp: 0,
			magicPoints: 0
		};
		
		//	Skills
		this.melee = 0;	// Melee combat modifer
		this.ranged = 0;	// Ranged combat modifier
		this.magic = 0;	//	Magic use modifier
		
		//	Mechanics stats
		this._currentHP = this.maxHP;
		this.magicPoints = this.baseMagicPoints;	// Magic Points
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
		this.magicPointsRecoveredPerTurn = 0;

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
		return 10 + this.dex_mod + this.bonuses.armor;
	}

	get	initiative() {
		return this.dex_mod;
	}

	get	movement() {
		return 6 + this.dex_mod + this.bonuses.movement;
	}

	get	maxHP() {
		return 15 + (this.con * 2) + this.bonuses.hp;
	}

	get currentHP() {
		return this._currentHP;
	}

	set currentHP(value) {
		this._currentHP = value;
	}

	get	meleeAttack() {
		return this.melee + this.str_mod + this.bonuses.melee;
	}

	get	rangedAttack() {
		return this.ranged + this.dex_mod + this.bonuses.ranged;
	}

	get	magicAttack() {
		return this.magic + this.int_mod + this.bonuses.magic;
	}

	get name() { return this._playername ?? "Unknown"; }

	get currentWeapon() {
		return this.weapon;
	}

	get baseMagicPoints() {
		return 10;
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

	addSpell(spellId) {
		this.spells.push(spellId);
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

	recoverMagicPoints() {
		this.magicPoints += this.magicPointsRecoveredPerTurn;
	}
}

export { BaseClass };