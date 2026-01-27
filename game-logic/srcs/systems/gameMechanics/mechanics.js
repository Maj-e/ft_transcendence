/*
**	Game mechanics functions: die rolls and attack function
*/

/*
**	Returns a random value between 1 and 20
*/
export function rolld20() {
	return (Math.floor(Math.random() * 20 + 1));
}

/*
**	Recieves a number (6 by default) and returns a random value
**	between 1 and the received number
*/
export function rollDamage(dice = 6) {
	return (Math.floor(Math.random() * dice + 1));
}


/*
**	Attack mechanics, receives attacker, defender and type.
**	Gets the attack modifier of the type received, rolls a die
**	and checks if the attack hits comparing to the defender's Armor Class
*/
export function attack(attacker, defender, type = 'melee') {
	let	attackValue;
	switch(type) {
		case 'melee' :
			attackValue = attacker.meleeAttack;
			break ;
		case 'ranged' :
			attackValue = attacker.rangedAttack;
			break ;
		case 'magic' :
			attackValue = attacker.magicAttack;
			break ;
		default:
			attackValue = 0;
	}
	const roll = rolld20();
	if (roll == 1) return false;
	if (roll == 20) return true;
	return (roll + attackValue >= defender.armorClass);
}

/*
**	Checks if the attacker can reach the defender with their
**	ranged attack. Euclidean distance, no obstacles.
*/
export function isTargetWithinRangedDistance(attacker, defender) {
	let x_gap = (defender.position.x - attacker.position.x) ** 2;
	let y_gap = (defender.position.y - attacker.position.y) ** 2;
	let distance_squared = x_gap + y_gap;
	let range_squared = 30 ** 2;//attacker.class.weaponUsed.range ** 2;
	return (distance_squared <= range_squared);
}
