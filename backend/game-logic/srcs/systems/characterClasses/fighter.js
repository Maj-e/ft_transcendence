import { BaseClass } from "./BaseClass.js";
import { getWeapon } from "../gameMechanics/weaponSystem.js";

export	class Fighter extends BaseClass {
	constructor(name) {
		super(name); // Calls baseClass constructor

		// Fighter initial stats
		this.str = 7;
		this.dex = 5;
		this.con = 7;
		this.int = 4;

		// Fighter initial skills
		this.melee = 2;
		this.ranged = 0;
		this.magic = 0;

		//	Initial Hit Points recalculated
		this.currentHP = this.maxHP;
	}
}