/*
**	Combat mechanics class. Methods related to combat rules.
*/

import { attack, rollDamage, getDistance, getChebyshevDistance} from './mechanics.js'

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
	
	let result = attack(attacker, target, weapon);
	if (result.hit) {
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

		if (weapon.bonus && weapon.bonus.damage) {
			damage += weapon.bonus.damage;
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
			roll: result.roll,
			attackValue: result.attackValue,
			defenderAC: result.defenderAC,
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
		targetName: target.name,
		roll: result.roll,
		attackValue: result.attackValue,
		defenderAC: result.defenderAC
	};
}

/*
**	Checks if the attacker can reach the target from their position
**	with their weapon.
**	Melee weapons use Chebyshev distance (diagonals count as 1).
**	Ranged/magic weapons use Manhattan distance.
*/
export function isTargetWithinWeaponRange(attacker, target, weapon) {
	const isMelee = weapon.attack_skill === 'melee';
	const distance = isMelee
		? getChebyshevDistance(attacker, target)
		: getDistance(attacker, target);
	return distance <= weapon.range;
}