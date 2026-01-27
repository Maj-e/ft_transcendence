import { baseClass } from "../baseClass.js";

export	class Ranger extends baseClass {
	constructor() {
		super(); // Calls baseClass constructor

		// Ranger initial stats
		this.str = 5;
		this.dex = 7;
		this.con = 5;
		this.int = 5;

		// Ranger initial skills
		this.melee = 0;
		this.ranged = 2;
		this.magic = 0;

		//	Initial Hit Points recalculated
		this.currentHP = this.maxHP;
	}
}