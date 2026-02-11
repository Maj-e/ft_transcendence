import { Injectable } from "@nestjs/common";
import { Lobby } from "./lobby.entity";
import { GameInstance } from "../game/game.instance";
import { randomUUID } from "crypto";
import { LobbyPlayer } from "./lobby.types";

@Injectable()
export class LobbyManager {
    private lobbies = new Map<string, Lobby>();
    private games = new Map<string, GameInstance>();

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

        this.games.set(gameId, game);
        lobby.status = "in-game";

        return { gameId };
    }

    getGame(gameId: string) {
        return this.games.get(gameId);
    }
}