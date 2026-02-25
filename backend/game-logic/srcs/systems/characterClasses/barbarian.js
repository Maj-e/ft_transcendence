import { BaseClass } from "./BaseClass.js";

export class Barbarian extends BaseClass {
	constructor(name) {
		super(name); // Calls baseClass constructor

		this.className = "barbarian";
		
		// Barbarian initial stats
		this.str = 8;
		this.dex = 5;
		this.con = 6;
		this.int = 3;
		this.talentPointsRecoveredPerTurn = 1;
		this.maxTalentPoints = 5;
		this.currentTalentPoints = this.maxTalentPoints;

		// Barbarian initial skills
		this.melee = 3;
		this.ranged = 0;
		this.magic = 0;

		//	Initial Hit Points recalculated
		this.currentHP = this.maxHP;

		//	Shop stats
		this.maxEquippedItems = 4;
		this.maxEquippedWeapons = 1;
		this.maxEquippedSpells = 0;
		this.maxEquippedTalents = 6;
	}
}