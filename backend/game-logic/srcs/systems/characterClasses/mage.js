import { BaseClass } from "./BaseClass.js";
import { getWeapon } from "../gameMechanics/weaponSystem.js";

export class Mage extends BaseClass {
	constructor(name) {
		super(name); // Calls baseClass constructor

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
	}
}