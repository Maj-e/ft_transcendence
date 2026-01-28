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
**	Returns Chebyshev distance, consistent for tactics, low computation 
**	and works with diagonals.
**	Parameters: a and b must be objects with a position property
**	containing x and y coordinates as finite numbers.
**	Throws an error if parameters are invalid.
*/
export function getDistance(a, b) {
	// Validate objects are not null/undefined
	if (!a || !b) {
		throw new Error('getDistance: both parameters must be valid objects');
	}
	
	// Validate position property exists
	if (!a.position || !b.position) {
		throw new Error('getDistance: both objects must have a position property');
	}
	
	// Validate x and y coordinates exist and are finite numbers
	if (typeof a.position.x !== 'number' || typeof a.position.y !== 'number' ||
		typeof b.position.x !== 'number' || typeof b.position.y !== 'number') {
		throw new Error('getDistance: position.x and position.y must be numbers');
	}
	
	if (!isFinite(a.position.x) || !isFinite(a.position.y) ||
		!isFinite(b.position.x) || !isFinite(b.position.y)) {
		throw new Error('getDistance: position coordinates must be finite numbers');
	}
	
	const dx = Math.abs(a.position.x - b.position.x);
	const dy = Math.abs(a.position.y - b.position.y);
	return Math.max(dx, dy);
}
