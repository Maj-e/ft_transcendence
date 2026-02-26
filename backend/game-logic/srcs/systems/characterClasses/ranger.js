import { BaseClass } from "./BaseClass.js";

export	class Ranger extends BaseClass {
	constructor(name) {
		super(name); // Calls baseClass constructor

		this.className = "ranger";

		// Ranger initial stats
		this.str = 5;
		this.dex = 7;
		this.con = 5;
		this.int = 5;
		this.talentPointsRecoveredPerTurn = 1;
		this.maxTalentPoints = 5;
		this.currentTalentPoints = this.maxTalentPoints;

		// Ranger initial skills
		this.melee = 0;
		this.ranged = 2;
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