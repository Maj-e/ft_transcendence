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
		return false;
	
	const weapon = attacker.weapon;
	
	if (!weapon)
		return false;

	if (!isTargetWithinWeaponRange(attacker, target, weapon))
		return false;
	
	if (attack(attacker, target, weapon.attack_skill)) {
		let damage = rollDamage();
		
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

	}
	return true;
}

/*
**	Checks if the attacker can reach the target from their position
**	with their weapon.
*/
export function isTargetWithinWeaponRange(attacker, target, weapon) {
	const distance = getDistance(attacker, target);
	return distance <= weapon.range;
}