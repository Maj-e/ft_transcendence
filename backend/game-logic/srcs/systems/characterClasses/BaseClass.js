/*
** Base Player Character Class.
** Shared atributes and skills across all game classes
*/
//import { Stats } from "../../../models/Character";
import { getTalent } from '../../index.js';
import { getWeapon, weaponExists } from '../gameMechanics/weaponSystem.js';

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
			magicPoints: 0,
			talentPoints: 0
		};
		
		//	Skills
		this.melee = 0;	// Melee combat modifer
		this.ranged = 0;	// Ranged combat modifier
		this.magic = 0;	//	Magic use modifier
		
		//	Mechanics stats
		this._currentHP = this.maxHP;
		this.hasMoved = false;	// Indicates if the character has moved during their turn
		this.hasCommitted = false;	// Indicates if the character has used their main action (attack/spell)
		this.bonusActions = 0;	// Number of bonus actions available from talents
		this.inventory = [];
		
		// Talents
		this.talents = [];
		this.talentPointsRecoveredPerTurn = 0;
		this.maxTalentPoints = null;
		this.currentTalentPoints = null;
		
		// Buffs
		this.buffs = [];
		
		// Spells
		this.spells = [];
		this.cooldowns = {};
		this.currentMagicPoints = null;
		this.maxMagicPoints = null;	// Magic Points
		this.magicPointsRecoveredPerTurn = 0;

		//	Flag for character death
		this.isDead = false;

		//	Shop system variables
		this.maxCustomizationPoints = 0;
		this.currentCustomizationPoints = 0;
		this.maxEquippedItems = 0;
		this.maxEquippedWeapons = 0;
		this.maxEquippedSpells = 0;
		this.maxEquippedTalents = 0;
		this.equippedItems = [];
		this.equippedTalents = [];
		this.equippedWeapons = [];
		this.equippedSpells = [];
		this.equippedPotion = null;

		this.teamId;
		this.coalition = null;
		this.coalitionColor = null;
	}

	//	Modifiers
	get	str_mod() { return this.str - 5; }
	get	dex_mod() { return this.dex - 5; }
	get	int_mod() { return this.int - 5; }
	get	con_mod() { return this.con - 5; }

	//	Derived live
	get	armorClass() {
		const effectiveDex = this.dex + (this.bonuses.dex || 0);
		return 10 + (effectiveDex - 5) + this.bonuses.armor;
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

	get maxTalentPoints() {
		return this._maxTalentPoints;
	}

	set maxTalentPoints(value) {
		this._maxTalentPoints = value;
	}

	get currentTalentPoints() {
		return this._currentTalentPoints;
	}

	set currentTalentPoints(value) {
		this._currentTalentPoints = value;
	}

	addTalent(talentId) {
		this.talents.push(talentId);
	}

	addBuff(buffId, duration) {
		this.buffs.push({
			id: buffId,
			remaining: duration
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

	selectWeapon(weaponId) {
		if (!this.inventory.includes(weaponId)) {
			return { success: false, message: "Weapon not in inventory" };
		}
		try {
			const weaponData = getWeapon(weaponId);
			this.weapon = weaponData;
			return { success: true, message: "Weapon equipped", weapon: weaponData };
		} catch (error) {
			return { success: false, message: error.message };
		}
	}

	equipItem(itemId, itemType, slot) {
		switch (itemType) { 
            case ("Equipment"):
                return this.equipEquipment(itemId, slot);
			case ("Spell"):
				return this.equipSpell(itemId, slot);
			case ("Potion"):
				return this.equipPotion(itemId, slot);
			case ("Weapon"):
				return this.equipWeapon(itemId, slot);
        }
	}

	equipWeapon(weaponId, slot) {
		if (slot >= this.maxEquippedWeapons) {
			return { success: false, message: "Invalid slot" };
		}
		// Verify weapon is in inventory
		if (!this.inventory.includes(weaponId)) {
			return { success: false, message: "Weapon not in inventory" };
		}
		
		// Get weapon data
		try {
			const weaponData = getWeapon(weaponId);
			this.equippedWeapons[slot] = weaponData;
			return { success: true, message: "Weapon equipped", weapon: weaponData };
		} catch (error) {
			return { success: false, message: error.message };
		}
	}

	equipEquipment(itemId, slot) {
		if (slot >= this.maxEquippedItems) {
			return { success: false, message: "Invalid slot" };
		}

		if (!this.inventory.includes(itemId)) {
			return { success: false, message: "Item not in inventory" };
		}

		try {
			const itemData = getItem(itemId);
			if (itemData.category === "potion") {
				return { success: false, message: "Cannot equip a potion" };
			}
			this.equippedItems[slot] = itemData;
			return { success: true, message: "Item equipped" };
		} catch (error) {
			return { success: false, message: error.message };
		}
	}

	equipSpell(spellId, slot) {
		if (slot >= this.maxEquippedSpells) {
			return { success: false, message: "Invalid spell slot" };
		}

		if (!this.spells.includes(spellId)) {
			return { success: false, message: "Spell not learned" };
		}

		try {
			const spellData = getSpell(spellId);
			this.equippedSpells[slot] = spellData;
			return { success: true, message: "Spell equipped" };
		} catch (error) {
			return { success: false, message: error.message };
		}
	}

	equipPotion(itemId) {
		if (!this.inventory.includes(itemId)) {
			return { success: false, message: "Item not in inventory" };
		}

		try {
			const itemData = getItem(itemId);
			if (itemData.category !== "potion") {
				return { success: false, message: "That's not a potion" };
			}
			this.equippedPotion = itemData;
			return { success: true, message: "Item equipped" };
		} catch (error) {
			return { success: false, message: error.message };
		}
	}	

	recoverMagicPoints() {
		if (this.currentMagicPoints === null) {
			return ;
		}
		if (this.currentMagicPoints + this.magicPointsRecoveredPerTurn > this.maxMagicPoints)
			this.currentMagicPoints = this.maxMagicPoints;
		else {
			this.currentMagicPoints += this.magicPointsRecoveredPerTurn;
		}		
	}

	recoverTalentPoints() {
		if (this.maxTalentPoints === null) {
			return ;
		}
		if (this.currentTalentPoints + this.talentPointsRecoveredPerTurn > this.maxTalentPoints){
			this.currentTalentPoints = this.maxTalentPoints;
		}
		else {
			this.currentTalentPoints += this.talentPointsRecoveredPerTurn;
		}
	}

	buyCustomizationElement(elementId) {
		const found = findElementById(elementId);
		if (!found)
			return { success: false, message: "Element not found" };

		const { type, data } = found;
		const cost = data.cost ?? 0;

		if (cost > this.currentCustomizationPoints)
			return { success: false, message: "Not enough customization points" };

		if (data.class && data.class !== this.className)
			return { success: false, message: "This element is exclusive for class " + data.class };

		if (type === "talent" && this.talents.includes(elementId))
			return { success: false, message: "Talent already acquired" };
		if (type === "spell" && this.spells.includes(elementId))
			return { success: false, message: "Spell already acquired" };
		if ((type === "weapon" || type === "item") && this.inventory.includes(elementId))
			return { success: false, message: "Already acquired" };

		// Limit: maximum 2 weapons in inventory
		if (type === "weapon") {
			const ownedWeapons = this.inventory.filter(id => weaponExists(id)).length;
			if (ownedWeapons >= 2)
				return { success: false, message: "Cannot own more than 2 weapons" };
		}

		if (type === "talent") this.addTalent(elementId);
		if (type === "spell") this.addSpell(elementId);
		if (type === "weapon" || type === "item") this.inventory.push(elementId);
		this.currentCustomizationPoints -= cost;

		return { success: true, message: "Element acquired", cost};
	}

	findElementById(elementId) {
		try {
			const talentData = getTalent(elementId);
			return { type: "talent", data: talentData };
		} catch {}
		try {
			const weaponData = getWeapon(elementId);
			return { type: "weapon", data: weaponData };
		} catch {}
		try {
			const spellData = getSpell(elementId);
			return { type: "spell", data: spellData };
		} catch {}
		try {
			const itemData = getItem(elementId);
			return { type: "item", data: itemData };
		} catch {}
		return null;
	}
}

export { BaseClass };
