import { TurnManager } from "@game/logic";

export class GameInstance {
    id: string;
    turnManager: TurnManager;
    players: string[];

    constructor(id:string, players: any[]) {
        this.id = id;
        this.players = players.map(p => p.id);
        this.turnManager = new TurnManager(players);
    }

    performAction(playerId: string, action: any) {
        return this.turnManager.performAction(playerId, action);
    }

    state() {
        return this.turnManager.getGameState();
    }
}