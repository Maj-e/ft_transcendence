import { BaseClass } from "./BaseClass.js";
import { getWeapon } from "../gameMechanics/weaponSystem.js";

export	class Rogue extends BaseClass {
	constructor(name) {
		super(name); // Calls baseClass constructor

		this.className = "rogue";

		// Rogue initial stats
		this.str = 5;
		this.dex = 8;
		this.con = 4;
		this.int = 5;
		this.talentPointsRecoveredPerTurn = 1;
		this.maxTalentPoints = 5;
		this.currentTalentPoints = this.maxTalentPoints;

		// Rogue initial skills
		this.melee = 1;
		this.ranged = 1;
		this.magic = 0;

		//	Initial Hit Points recalculated
		this.currentHP = this.maxHP;

		//	Shop stats
		this.maxEquippedItems = 4;
		this.maxEquippedWeapons = 2;
		this.maxEquippedSpells = 0;
		this.maxEquippedTalents = 5;
	}
}