import { TurnManager, CharacterFactory, map } from "@game/logic";
import { LobbyPlayer } from "../lobby/lobby.types";

export class GameInstance {
    id: string;
    turnManager: TurnManager;
    players: string[];

    constructor(id: string, lobbyPlayers: LobbyPlayer[]) {
        this.id = id;
        this.players = lobbyPlayers.map(p => p.id);
        
        // Convert lobby players to game characters
        const characters = lobbyPlayers.map((p, index) => {
            const character = CharacterFactory.create(
                p.selectedCharacterId || 'fighter',
                p.name
            );
            character.id = p.id;
            // Assign initial random position using temp TurnManager
            const tempTM = new TurnManager([], map);
            character.position = tempTM.generateRandomPosition();
            return character;
        });

        this.turnManager = new TurnManager(characters, map);
        const initiativeResult = this.turnManager.rollInitiative(this.turnManager.players);
        this.turnManager.players = initiativeResult.players;
    }

    performAction(playerId: string, action: any) {
        return this.turnManager.performAction(playerId, action);
    }

    state() {
        return this.turnManager.getGameState();
    }

    isPlayerTurn(playerId: string) {
        return this.turnManager.isPlayerTurn(playerId);
    }

    get activePlayerId() {
        return this.turnManager.activePlayer?.id;
    }
}