import { Injectable, Inject, OnModuleInit } from "@nestjs/common";
import { Lobby } from "./lobby.entity";
import { GameInstance } from "../game/game.instance";
import { randomUUID } from "crypto";
import { LobbyPlayer } from "./lobby.types";
import { GameService } from "../game/game.service";
import { CharacterService } from "../character/character.service";

//  Temporary TEAMS
const TEAMS = ['red', 'blue'];

@Injectable()
export class LobbyManager implements OnModuleInit {
    private lobbies = new Map<string, Lobby>();
    private globalLobbyId: string | null = null;

    constructor(
        @Inject(GameService) private gameService: GameService,
        @Inject(CharacterService) private characterService: CharacterService
    ) {}

    // Lobby creation upon server start
    onModuleInit() {
        const id = randomUUID();
        const lobby = new Lobby(id, 'system');
        this.lobbies.set(id, lobby);
        this.globalLobbyId = id;
        console.log(`🎮 Global lobby created: ${id}`);
    }

    // Global lobby getter
    getGlobalLobby() {
        if (!this.globalLobbyId) throw new Error("Global lobby not initialized");
        const lobby = this.lobbies.get(this.globalLobbyId);
        if (!lobby) throw new Error("Global lobby not found");
        return lobby;
    }

    //Auto join for users with created characters
    async autoJoinLobby(userId: string, name: string) {
        const characters = await this.characterService.findByUserId(userId);

        if (characters.length === 0) {
            throw new Error("User must create a character first");
        }

        const lobby = this.getGlobalLobby();
        const teamCounts = TEAMS.map(team =>
            Array.from(lobby.players.values()).filter(p => p.teamId === team).length
        ); 
        const minCount = Math.min(...teamCounts);
        const teamId = TEAMS[teamCounts.indexOf(minCount)];

        const player: LobbyPlayer = {
            id: userId,
            name: name,
            ready: false,
            selectedCharacterId: characters[0].id, // Autoselected by default
            teamId
        };

        lobby.addPlayer(player);
        return {
            ...lobby.serialize(),
            character: characters[0]
        };
    }

    createLobby(hostId: string) {
        const id = randomUUID();
        const lobby = new Lobby(id, hostId);
        this.lobbies.set(id, lobby);
        return lobby.serialize();
    }

    listLobbies() {
        return [...this.lobbies.values()].map(l => l.serialize());
    }
    
    joinLobby(lobbyId: string, player: LobbyPlayer) {
        const lobby = this.lobbies.get(lobbyId);
        if (!lobby) throw new Error("Lobby not found");

        const teamCounts = TEAMS.map(team =>
            Array.from(lobby.players.values()).filter(p => p.teamId === team).length
        ); 
        const minCount = Math.min(...teamCounts);
        const teamId = TEAMS[teamCounts.indexOf(minCount)];
        player.teamId = teamId;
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