/*
**	Combat mechanics class. Methods related to combat rules.
*/

import { attack, rollDamage, getDistance} from './mechanics.js'

/*
**	attackPlayer, attacker attempts to hit a target player, if succesful, deals damage
**	Returns true or false to use in animation rendering.
*/
export function	attackPlayer(attacker, target) {
	if (!attacker || !target)
		return {
			hit: false,
			reason: 'Wrong parameters',
			message: 'No attacker and or no target'
		};
	
	const weapon = attacker.weapon;
	
	if (!weapon)
		return {
			hit: false,
			reason: 'Wrong parameters',
			message: 'Attacker has no weapon'
		};

	if (!isTargetWithinWeaponRange(attacker, target, weapon))
		return {
			hit: false,
			reason: 'out_of_range',
			message: 'Target out of weapon range'
		};
	
	if (attack(attacker, target, weapon.attack_skill)) {
		let damage = rollDamage();
		const previousHP = target.currentHP;
		
		switch (weapon.attack_skill) {
			case 'melee':
				damage += attacker.str_mod;
				break;
			case 'ranged':
				damage += attacker.dex_mod;
				break;
			case 'magic':
				damage += attacker.int_mod;
				break;
		}

		target.takeDamage(damage);
		return {
			hit: true,
			attackerId: attacker.id,
			attackerName: attacker.name,
			targetId: target.id,
			targetName: target.name,
			weapon: attacker.weapon.name,
			weaponType: attacker.weapon.type,
			damage: damage,
			previousHP: previousHP,
			currentHP: target.currentHP,
			maxHP: target.maxHP,
			isDead: target.currentHP <= 0
		};
	}
	return {
		hit: false,
		reason: 'miss',
		message: 'Attack missed',
		attackerId: attacker.id,
		attackerName: attacker.name,
		targetId: target.id,
		targetName: target.name
	};
}

/*
**	Checks if the attacker can reach the target from their position
**	with their weapon.
*/
export function isTargetWithinWeaponRange(attacker, target, weapon) {
	const distance = getDistance(attacker, target);
	return distance <= weapon.range;
}