import { BaseClass } from "./BaseClass.js";
import { getWeapon } from "../gameMechanics/weaponSystem.js";

export class Barbarian extends BaseClass {
	constructor(name) {
		super(name); // Calls baseClass constructor

		// Barbarian initial stats
		this.str = 8;
		this.dex = 5;
		this.con = 6;
		this.int = 3;

		// Barbarian initial skills
		this.melee = 3;
		this.ranged = 0;
		this.magic = 0;

		//	Initial Hit Points recalculated
		this.currentHP = this.maxHP;
	}
}