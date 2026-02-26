import { BaseClass } from "./BaseClass.js";

export class Mage extends BaseClass {
	constructor(name) {
		super(name); // Calls baseClass constructor

		this.className = "mage";

		// Mage initial stats
		this.str = 4;
		this.dex = 5;
		this.con = 4;
		this.int = 8;

		// Mage initial skills
		this.melee = 0;
		this.ranged = 0;
		this.magic = 2;

		//	Initial Hit Points recalculated
		this.currentHP = this.maxHP;

		//	Initial magic points recovered each turn
		this.magicPointsRecoveredPerTurn = 1;
		this.maxMagicPoints = 10;
		this.currentMagicPoints = this.maxMagicPoints;

		//	Shop stats
		this.maxEquippedItems = 4;
		this.maxEquippedWeapons = 1;
		this.maxEquippedSpells = 6;
		this.maxEquippedTalents = 0;
	}
}