import { LobbyPlayer, LobbyStatus } from "./lobby.types";

export class Lobby {
    id: string;
    players: Map<string, LobbyPlayer> = new Map();
    status: LobbyStatus = "waiting";
    maxPlayers = 4;

    constructor(id: string) {
        this.id = id;
    }

    addPlayer(player: LobbyPlayer) {
        if (this.players.size >= this.maxPlayers)
            throw new Error("Lobby full");

        this.players.set(player.id, player);
    }

    removePlayer(playerId: string) {
        this.players.delete(playerId);
    }

    setReady(playerId: string, ready: boolean) {
        const p = this.players.get(playerId);
        if (!p) throw new Error("Player not found");
        p.ready = ready;
    }

    canStart() {
        if (this.players.size < 2) return false;
        return [...this.players.values()].every(p => p.ready);
    }

    serialize() {
        return {
            id: this.id,
            status: this.status,
            players: [...this.players.values()],
            count: this.players.size,
        };
    }
}