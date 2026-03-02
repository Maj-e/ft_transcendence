import { TurnManager, CharacterFactory, map } from "@game/logic";
import { CoalitionInfo, normalizeCoalitionName, resolveCoalitionColor } from "../shared/coalitions";

const TEAMS = ['red', 'blue'];

export class GameInstance {
    id: string;
    turnManager: TurnManager;
    players: any[] = [];
    started = false;
    hostId: string | null = null;
    status: 'waiting' | 'in-game' | 'finished' = 'waiting';
    createdAt = Date.now();
    lastActivityAt = Date.now();
    spectators: { id: string; name: string }[] = [];
    gameMode: 'ffa' | 'teams' | 'coalitions' = 'ffa';

    constructor(id: string, mapSize: number, gameMode: 'ffa' | 'teams' | 'coalitions' = 'ffa') {
        this.id = id;
        this.gameMode = gameMode;
        this.turnManager = new TurnManager([], map, gameMode);
    }

    addPlayer(userId:string, name:string, classType:string, coalitionInfo?: CoalitionInfo | null) {
        const existing = this.getPlayer(userId);
        if (existing) return { success: true, playerId: userId, state: this.state() };

        if (this.started)
            return { success:false, message:"Game already started" };

        if (!this.turnManager.isValidName(name))
            return { success:false, message:"Name taken" };

        const char = CharacterFactory.create(classType, name);
        char.id = userId;
        char.position = this.turnManager.generateRandomPosition();
        if (coalitionInfo) {
            char.coalition = normalizeCoalitionName(coalitionInfo.coalition);
            char.coalitionColor =
                coalitionInfo.coalitionColor ?? resolveCoalitionColor(char.coalition);
        }
        if (this.gameMode === 'teams') {
            char.teamId = this.assignTeam();
        } else if (this.gameMode === 'coalitions') {
            char.teamId = normalizeCoalitionName(coalitionInfo?.coalition) ?? null;
        }

        this.players.push(char);
        this.turnManager.addPlayer(char);

        if (!this.hostId)
            this.hostId = userId;

        return {
            success:true,
            playerId:userId,
            state:this.state()
        };
    }

    getPlayer(userId: string) {
        return this.players.find(p => p.id === userId);
    }

    reconnect(userId: string) {
        const player = this.getPlayer(userId);
        if (!player) {
            return { success: false, message: "Player not in this game" };
        }

        if (player.leftGame) {
            player.leftGame = false;
            player.isDead = false;
        }

        return {
            success: true,
            playerId: userId,
            state: this.state()
        };
    }

    removePlayer(playerId:string){

        this.players = this.players.filter(p=>p.id!==playerId);
        this.turnManager.players =
            this.turnManager.players.filter(p=>p.id!==playerId);

        if (this.hostId===playerId)
            this.hostId = this.players[0]?.id ?? null;

        return { success:true };
    }

    start() {
        if (this.players.length < 2)
            return { success:false, message:"Need at least 2 players" };

        const init = this.turnManager.rollInitiative(this.players) as unknown as {
            players: any[];
            rolls: any[];
        };

        this.turnManager.players = init.players;
        this.turnManager.currentIndex = 0;
        this.started = true;
        this.status = 'in-game';

        return {
            success:true,
            state:this.state(),
            initiative:init.rolls
        };
    }

    performAction(playerId: string, action: any) {
        if (!this.players.find(p => p.id === playerId)) {
            return { success:false, message:"Spectators cannot act" };
        }

        if (!this.started)
            return { success:false, message:"Game not started" };

        this.lastActivityAt = Date.now();

        const result = this.turnManager.performAction(playerId, action);
        this._checkGameOver();

        return result;
    }

    state() {
        return {
            id: this.id,
            status: this.status,
            gameMode: this.gameMode,
            started: this.started,
            hostId: this.hostId,
            playerCount: this.players.length,
            spectators: this.spectators,
            spectatorCount: this.spectators.length,
            ...this.turnManager.getGameState()
        };
    }

    leave(playerId: string) {
        const player = this.turnManager.players.find(p => p.id === playerId);
        if (!player) return { success: false };

        if (!this.started) {
            this.removePlayer(playerId);
            return { success: true };
        }

        player.isDead = true;
        player.leftGame = true;

        if (this.turnManager.activePlayer?.id === playerId) {
            this.turnManager.nextTurn();
        }

        this.lastActivityAt = Date.now();
        this._checkGameOver();

        return { success: true };
    }

    private _checkGameOver() {
        const alive = this.turnManager.players.filter(p => !p.isDead);

        if (alive.length <= 1 && this.turnManager.players.length > 1) {
            this.status = 'finished';
            this.turnManager.gameOver = true;
        }
    }

    get activePlayerId(){
        return this.turnManager.activePlayer?.id;
    }

    addSpectator(userId: string, name: string) {
        const existing = this.spectators.find(s => s.id === userId);
        if (existing) return { success: true, spectatorId: userId, state: this.state() };

        if (this.players.find(p => p.id === userId)) {
            return { success: false, message: "Already a player" };
        }

        this.spectators.push({ id: userId, name });

        return { success: true, spectatorId: userId, state: this.state() };
    }

    removeSpectator(userId: string) {
        this.spectators = this.spectators.filter(s => s.id !== userId);
        return { success: true };
    }

    summary() {
        return {
            gameId: this.id,
            status: this.status,
            started: this.started,
            playerCount: this.players.length,
            spectatorCount: this.spectators?.length || 0,
            hostId: this.hostId,
            createdAt: this.createdAt
        };
    }
    private assignTeam() {
        const counts: Record<string, number> = {
            red: 0,
            blue: 0
        };

        for (const p of this.players) {
            if (p.teamId) {
                counts[p.teamId] = (counts[p.teamId] || 0) + 1;
            }
        }

        // Assign to the team with fewer players
        return counts.red <= counts.blue ? 'red' : 'blue';
    }
}
