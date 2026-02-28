import { LobbyPlayer, LobbyStatus } from "./lobby.types";

export class Lobby {
    id: string;
    hostId: string;
    players: Map<string, LobbyPlayer> = new Map();
    status: LobbyStatus = "waiting";
    maxPlayers = 45;

    constructor(id: string, hostId: string) {
        this.id = id;
        this.hostId = hostId;
    }

    ensureJoinable() {
        if (this.status !== "waiting")
            throw new Error("Lobby already started");
    }

    addPlayer(player: LobbyPlayer) {
        this.ensureJoinable();

        if (this.players.size >= this.maxPlayers)
            throw new Error("Lobby full");

        this.players.set(player.id, player);
    }

    selectCharacter(playerId: string, characterId: string) {
        const player = this.players.get(playerId);
        if (!player) throw new Error("Player not found");

        player.selectedCharacterId = characterId;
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

        return [...this.players.values()].every(
            p => p.ready && p.selectedCharacterId
        );
    }

    serialize() {
        return {
            id: this.id,
            status: this.status,
            players: [...this.players.values()],
            count: this.players.size,
        };
    }

    finish() {
        this.status = "finished";
    }
}