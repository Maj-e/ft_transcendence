import { rolld20 } from './mechanics.js'
import BaseClass from '../characterClasses/BaseClass.js'

/*

Add this to turn manager
for (const id in player.class.cooldowns) {
    if player.class.cooldowns[id] > 0)
        player.class.cooldowns[id]--;
}

*/

class   TurnManager {
    constructor(players = []) {
        this.players = players; // BaseClass objects array
        this.currentIndex = 0;  // Active player index
        this.turnNumber = 1;    // Turn counter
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
                //  action.x & action.y expected
                this.activePlayer.position = {x: action.x, y: action.y };
                break;
            
            case "attack":
                //  TO DO
                break ;
            
            case "castSpell":
                //  TO DO
                break ;
            
            default:
                return { success: false, message: "Invalid action" };

        }
        this.nextTurn();
        return { success: true, message: "Action executed", turn: this.turnNumber };
    }

    //  Next player's turn
    nextTurn() {
        this.currentIndex++;
        if (this.currentIndex >= this.players.length) {
            this.currentIndex = 0;
            this.turnNumber++;
        }
    }

    //  Game state for the frontend
    getGameState() {
        return {
            turnNumber: this.turnNumber,
            activePlayerId: this.activePlayer.id,
            players: this.players.map(p => ({
                id: p.id,
                name: p.name,
                position: p.position,
                currentHP: p.currentHP,
            })),
        };
    }
}

export default TurnManager;
