import { Controller, Get, Post, Body } from "@nestjs/common";
import { LobbyManager } from "./lobby.manager";
import { randomUUID } from "crypto";

@Controller("lobby")
export class LobbyController {
    constructor(private lobby: LobbyManager) {}

    @Post("create")
    create() {
        return this.lobby.createLobby();
    }

    @Get()
    list() {
        return this.lobby.listLobbies();
    }

    @Post("join")
    join(@Body() body: { lobbyId: string; name: string }) {
        return this.lobby.joinLobby(body.lobbyId, {
            id: randomUUID(),
            name: body.name,
            ready: false,
        });
    }

    @Post("select-character")
    selectCharacter(
        @Body() body: { lobbyId: string; playerId: string; characterId: string }) {
        return this.lobby.selectCharacter(body.lobbyId, body.playerId, body.characterId);
    }

    @Post("ready")
    ready(@Body() body: { lobbyId: string; playerId: string; ready: boolean }) {
        return this.lobby.setReady(body.lobbyId, body.playerId, body.ready);
    }

    @Post("start")
    start(@Body() body: { lobbyId: string }) {
        return this.lobby.startGame(body.lobbyId);
    }
}