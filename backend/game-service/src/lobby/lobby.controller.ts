import { Controller, Get, Post, Body, Headers, BadRequestException } from "@nestjs/common";
import { LobbyManager } from "./lobby.manager";
import { randomUUID } from "crypto";

@Controller("lobby")
export class LobbyController {
    constructor(private lobby: LobbyManager) {}

    private extractUserId(headers: any) : string {
        const userId = headers['x-user-id'] || headers['authorization']?.split(' ')[1];
        if (!userId) {
            throw new BadRequestException('UserId is required in headers (X-User-Id');
        }
        return userId;
    }

    @Post("auto-join")
    async autoJoin(@Body() body: { name: string }, @Headers() headers: any) {
        const userId = this.extractUserId(headers);
        return this.lobby.autoJoinLobby(userId, body.name);
    }

    @Get("global")
    getGlobal() {
        const lobby = this.lobby.getGlobalLobby();
        return lobby.serialize();
    }

    @Post("create")
    create(@Headers() headers: any) {
        const userId = this.extractUserId(headers);
        return this.lobby.createLobby(userId);
    }

    @Get()
    list() {
        return this.lobby.listLobbies();
    }

    @Post("join")
    join(@Body() body: { lobbyId: string; name: string }, @Headers() headers: any) {
        const userId = this.extractUserId(headers);
        return this.lobby.joinLobby(body.lobbyId, {
            id: userId,
            name: body.name,
            ready: false,
        });
    }

    @Post("select-character")
    selectCharacter(@Body() body: { lobbyId: string; playerId: string; characterId: string }, @Headers() headers: any) {
        const userId = this.extractUserId(headers);
        return this.lobby.selectCharacter(body.lobbyId, userId, body.characterId);
    }

    @Post("ready")
    ready(@Body() body: { lobbyId: string; playerId: string; ready: boolean }, @Headers() headers: any) {
        const userId = this.extractUserId(headers);
        return this.lobby.setReady(body.lobbyId, userId, body.ready);
    }

    @Post("start")
    start(@Body() body: { lobbyId: string }) {
        return this.lobby.startGame(body.lobbyId);
    }
}