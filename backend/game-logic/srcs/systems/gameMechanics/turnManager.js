import { rolld20, getManhattanDistance } from './mechanics.js'
import BaseClass from '../characterClasses/BaseClass.js'
import { attackPlayer } from './combat.js'

/*

Add this to turn manager
for (const id in player.class.cooldowns) {
    if player.class.cooldowns[id] > 0)
        player.class.cooldowns[id]--;
}

*/

class   TurnManager {
    constructor(players = [], map) {
        this.players = players; // BaseClass objects array
        this.currentIndex = 0;  // Active player index
        this.turnNumber = 1;    // Turn counter
        this.map = map;         // Map is received as a parameter
    }

    addPlayer(player) {
        this.players.push(player);
    }


    //  Returns current active player
    get activePlayer() {
        return this.players[this.currentIndex];
    }


    //  Checks if it's the player's turn
    isPlayerTurn(playerId) {
        return this.activePlayer.id === playerId;
    }


	// Generates a random initial position for a new player
    generateRandomPosition() {
        while (true) {
            const x = Math.floor(Math.random() * this.map[0].length);
            const y = Math.floor(Math.random() * this.map.length);
            const position = { x, y };
            if (this.isEmptyCell(position)) {
                return position;
            }
        }
    }


	// checks if there's a player in a cell
	isEmptyCell(position) {
		return !this.players.some(player =>
			player.position.x == position.x && player.position.y == position.y
		);
	}


	// Checks if there's a player with the name passed as a parameter    
    isValidName(name) {
    return !this.players.some(p => p.name === name);
}

    // Validates map limits
    isValidPosition(position) {
        return position.x >= 0 && position.x < this.map[0].length &&
            position.y >= 0 && position.y < this.map.length;
    }

    // Moves a player to a target position if valid and empty
    movePlayer(playerId, targetPosition) {
        // Find the player first
        const player = this.players.find(p => p.id === playerId);
        if (!player) {
            return { success: false, message: "Player not found" };
        }

        if (player.hasCommitted) {
            return { success: false, message: "Cannot move after using main action" };
        }

        if (player.hasMoved) {
            return { success: false, message: "Already moved this turn" };
        }
        
        // Validate map limits
        if (!this.isValidPosition(targetPosition)) {
            return { success: false, message: "Position out of bounds" };
        }
        
        // Check if the cell is empty
        if (!this.isEmptyCell(targetPosition)) {
            return { success: false, message: "Cell is occupied" };
        }
        
        // Check movement range (Manhattan distance)
        const distance = getManhattanDistance(player.position, targetPosition);
        if (distance > player.movement) {
            return { 
                success: false, 
                message: `Too far (distance: ${distance}, max: ${player.movement})` 
            };
        }
        
        // Execute the move
        player.position = targetPosition;
        player.hasMoved = true;
        
        return { success: true, message: "Move executed", position: targetPosition };
    }

    //  Initiative system. Rolls a D20 for each character and adds the Initiative stat
    //  The characters will be added to the character queue from highest to lowest
    rollInitiative(players) {
        //  Create a map with a character and their initiative
        let combined = players.map((player) => ({
            player: player,
            initiative: player.initiative() + rolld20()
        }));
        // Sort the map by initiative
        combined.sort((a, b) => b.initiative - a.initiative);
        // Return the sorted characters
        return combined.map(item => item.player);
    }


    //  Performs the action if it's valid
    performAction(playerId, action) {
        if (!this.isPlayerTurn(playerId)) {
            return { success: false, message: "Not your turn" };
        }

        //  Action validation
        switch (action.type) {
            case "move":
                const targetPosition = { x: action.x, y: action.y };
                const moveResult = this.movePlayer(playerId, targetPosition);
                if (!moveResult.success) {
                    return moveResult;
                }
                // Move successful, but don't end turn - player can still attack
                return { success: true, message: "Move executed", position: moveResult.position };
            
            case "changeWeapon":
                // action.weaponId expected
                const player = this.players.find(p => p.id === playerId);
                if (!player) {
                    return { success: false, message: "Player not found" };
                }
                
                const changeResult = player.equipWeapon(action.weaponId);
                if (!changeResult.success) {
                    return changeResult;
                }
                
                // Does NOT call nextTurn() - player can still move
                return { success: true, message: changeResult.message, weapon: changeResult.weapon };
            
            case "attack":
                if (!action?.targetId) {
                    return { success: false, message: 'Target ID required' };
                }
                const currentPlayer = this.activePlayer
                if (currentPlayer.hasCommitted) {
                    return { success: false, message: 'Main action already used this turn' };
                }
                //  find target
                const target = this.players.find(p => p.id === action.targetId);
                if (!target){
                    return { success: false, message: 'Target not found' };
                }
                //  Cannot attack themselves
                if (currentPlayer.id === target.id) {
                    return { success: false, message: 'Cannot attack yourself' };
                }
                //  Execute attack
                const attackSuccess = attackPlayer(currentPlayer, target);
                if (attackSuccess) {
                    currentPlayer.hasCommitted = true;
                    break; // Continue to nextTurn()
                }
                return { success: false, message: 'Attack failed' };
            
            case "castSpell":
                //  TO DO
                break ;
            
            case "endTurn":
                // Manually end turn without performing any action
                break;
            
            default:
                return { success: false, message: "Invalid action" };

        }
        this.nextTurn();
        return { success: true, message: "Turn completed", turn: this.turnNumber };
    }


    //  Next player's turn
    nextTurn() {
        this.activePlayer.hasMoved = false; //  movement flag reset
        this.activePlayer.hasCommitted = false; //  action flag reset
        this.currentIndex++;
        if (this.currentIndex >= this.players.length) {
            this.currentIndex = 0;
            this.turnNumber++;
        }
    }


    //  Game state for the frontend
    getGameState() {
        return {
            map: this.map,
            turnNumber: this.turnNumber,
            activePlayerId: this.players.length > 0 ? this.activePlayer.id : null,
            players: this.players.map(p => ({
                id: p.id,
                name: p.name,
                position: p.position,
                maxHP: p.maxHP,
                currentHP: p.currentHP,
                movement: p.movement,
                weapon: p.weapon,
                inventory: p.inventory,
            })),
        };
    }
}

export default TurnManager;
