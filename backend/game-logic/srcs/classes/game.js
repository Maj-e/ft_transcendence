/*
**	Main class for the game.
**	
**	This class acts as the central hub of the game, coordinating all elements
**	and systems. It serves as the guardian of the game state, maintaining control
**	over active players, the map, and unique identifiers. Additionally, it acts as
**	the enforcer of the rules, validating every action (movements, names, positions)
**	before allowing modifications to the state, ensuring the integrity and consistency
**	of the game at all times.
*/

import { Player } from './player.js';

export class Game {
	// Constructor, creates a game from a map, empty player array and starting Id = 0.
	constructor(map) {
		this.players = [];
		this.maxId = 0;
		this.map = map;
	}

	// Creates a new player and adds it to the players array, increments maxId
	addPlayer(name, type) {
		if (this.isValidName(name)) {
			this.players.push(new Player(this.maxId, name, this.generateRandomPosition(), type));
			this.maxId++;
		}
	}

	// Generates a random initial position for a new player
	generateRandomPosition() {
		let position;
		while (true)
		{
			const x = Math.floor(Math.random() * this.map[0].length);
			const y = Math.floor(Math.random() * this.map.length);
			position = { x, y };
			if (this.isEmptyCell(position)) {
				break;
			}
		}
		return position;
	}

	// Moves a player to a target position if valid and empty
	movePlayer(playerId, targetPosition) {
		// Validate map limits
		if (targetPosition.x < 0 || targetPosition.x >= this.map[0].length ||
			targetPosition.y < 0 || targetPosition.y >= this.map.length)
			return false;
		
		// Check if the cell is empty
		if (this.isEmptyCell(targetPosition)) {
			const player = this.players.find(p => p.id == playerId);
			if (player && player.actionPoints > 0) {
				player.position = targetPosition;
				player.actionPoints--;
				return true; // succesful move
			}
		}
		return false; // invalid move
	}

	// checks if there's a player in a cell
	isEmptyCell(position) {
		return !this.players.some(player =>
			player.position.x == position.x && player.position.y == position.y
		);
	}

	// Checks if there's a player with the name passed as a parameter
	isValidName(name) {
		const player = this.players.find(p => p.name == name);
		if (player) {
			return false;
		}
		return true;
	}
}