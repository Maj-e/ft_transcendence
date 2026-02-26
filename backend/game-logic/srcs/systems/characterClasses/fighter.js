import { BaseClass } from "./BaseClass.js";

export	class Fighter extends BaseClass {
	constructor(name) {
		super(name); // Calls baseClass constructor

		this.className = "fighter";
		
		// Fighter initial stats
		this.str = 7;
		this.dex = 5;
		this.con = 7;
		this.int = 4;
		this.talentPointsRecoveredPerTurn = 1;
		this.maxTalentPoints = 5;
		this.currentTalentPoints = this.maxTalentPoints;

		// Fighter initial skills
		this.melee = 2;
		this.ranged = 0;
		this.magic = 0;

		//	Initial Hit Points recalculated
		this.currentHP = this.maxHP;

		//	Shop stats
		this.maxEquippedItems = 5;
		this.maxEquippedWeapons = 3;
		this.maxEquippedSpells = 0;
		this.maxEquippedTalents = 4;
	}
}