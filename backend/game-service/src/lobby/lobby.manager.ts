import { Injectable, Inject } from "@nestjs/common";
import { Lobby } from "./lobby.entity";
import { GameInstance } from "../game/game.instance";
import { randomUUID } from "crypto";
import { LobbyPlayer } from "./lobby.types";
import { GameService } from "../game/game.service";

@Injectable()
export class LobbyManager {
    private lobbies = new Map<string, Lobby>();

    constructor(
        @Inject(GameService) private gameService: GameService
    ) {}

    createLobby() {
        const id = randomUUID();
        const lobby = new Lobby(id);
        this.lobbies.set(id, lobby);
        return lobby.serialize();
    }

    listLobbies() {
        return [...this.lobbies.values()].map(l => l.serialize());
    }

    joinLobby(lobbyId: string, player: LobbyPlayer) {
        const lobby = this.lobbies.get(lobbyId);
        if (!lobby) throw new Error("Lobby not found");

        lobby.addPlayer(player);
        return lobby.serialize();
    }

    selectCharacter(lobbyId: string, playerId: string, characterId: string) {
        const lobby = this.lobbies.get(lobbyId);
        if (!lobby) throw new Error("Lobby not found");

        lobby.ensureJoinable();

        lobby.selectCharacter(playerId, characterId);
        return lobby.serialize();
    }

    setReady(lobbyId: string, playerId: string, ready: boolean) {
        const lobby = this.lobbies.get(lobbyId);
        if (!lobby) throw new Error("Lobby not found");

        lobby.ensureJoinable();
        lobby.setReady(playerId, ready);
        return lobby.serialize();
    }

    startGame(lobbyId: string) {
        const lobby = this.lobbies.get(lobbyId);
        if (!lobby) throw new Error("Lobby not found");
        if (!lobby.canStart()) throw new Error("Players not ready");

        const players = [...lobby.players.values()];

        const gameId = randomUUID();
        const game = new GameInstance(gameId, players);

        // Register the game in GameService
        this.gameService.registerGame(gameId, game);
        lobby.status = "in-game";

        return { gameId, players: players.map(p => ({ id: p.id, name: p.name })) };
    }

    getGame(gameId: string) {
        return this.gameService.getGame(gameId);
    }
}