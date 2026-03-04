import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { TurnManager, CharacterFactory, getSpell } from '@game/logic';
import { map } from '@game/logic';
import { GameInstance } from './game.instance';
import { CoalitionService } from '../coalition/coalition.service';

//  Temporary TEAMS
const TEAMS = ['red', 'blue'];

@Injectable()
export class GameService implements OnModuleInit {
  private games = new Map<string, GameInstance>();
  private cleanupTimers = new Map<string, ReturnType<typeof setTimeout>>();

  // private turnManager: TurnManager;
  // private nextPlayerId = 1;
  // private gameId: string;
  // private playerClasses: Record<number, string> = {};
  // private started = false;
  // private hostPlayerId: number | null = null;
  // private resetScheduled = false;
  // private gameOverAt: number | null = null;
  // private gameMode: 'ffa' | 'teams' | null = null;
  // private games = new Map<string, GameInstance>();
  // private spectators: Array<{ id: number; name: string; classType: string }> = [];
  // private nextSpectatorId = 10000;

  constructor(private readonly coalitionService: CoalitionService) {}

  // lifecycle init moved fuera del constructor to avoid duplicate constructors
  onModuleInit() {
    /* Sweep idle/abandoned games every 60s.
     * - Waiting rooms with no activity for 5min → delete
     * - Finished games older than 2min → delete
     * - In-game with no activity for 15min → delete (all players likely disconnected)
     */
    setInterval(() => {
      const now = Date.now();
      for (const [gid, game] of this.games) {
        const idle = now - (game.lastActivityAt ?? game.createdAt ?? now);
        if (game.status === 'waiting' && idle > 5 * 60_000) {
          this.games.delete(gid);
          this.cancelCleanup(gid);
        } else if (game.status === 'finished' && idle > 2 * 60_000) {
          this.games.delete(gid);
          this.cancelCleanup(gid);
        } else if (game.status === 'in-game' && idle > 15 * 60_000) {
          this.games.delete(gid);
          this.cancelCleanup(gid);
        }
      }
    }, 60_000);
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  createGame(mapSize: number = 20, gameMode: 'ffa' | 'teams' | 'coalitions' = 'ffa') {
    const gameId = this.generateId();

    const game = new GameInstance(gameId, mapSize, gameMode);

    this.games.set(gameId, game);

    return {
      gameId,
      status: "waiting",
      gameMode
    };
  }

  async joinGame(gameId: string, userId: string, name: string, classType: string) {
    const game = this.getGame(gameId);
    return game.addPlayer(userId, name, classType, null, null);
  }

  async joinGameId(gameId: string, userId: string, characterId: string) {
    const game = this.getGame(gameId);

    const [coalitionInfo, dbCharacter] = await Promise.all([
      this.coalitionService.resolveUserCoalition(userId),
      this.coalitionService.fetchCharacterForUser(characterId, userId),
    ]);

    if (!dbCharacter) {
      return { success: false, message: 'Character not found or does not belong to this user' };
    }

    return game.addPlayer(userId, dbCharacter.name, dbCharacter.className, coalitionInfo, dbCharacter);
  }

  startGame(gameId: string) {
    const game = this.getGame(gameId);

    if (game.started)
      return { success:false, message:"Already started" };

    return game.start();
  }

  // New instance-based methods
  registerGame(gameId: string, game: GameInstance) {
    this.games.set(gameId, game);
  }

  getGame(gameId: string): GameInstance {
    const game = this.games.get(gameId);
    if (!game) {
      throw new NotFoundException(`Game ${gameId} not found`);
    }
    return game;
  }

  getGameState(gameId: string) {
    const game = this.getGame(gameId);
    return game.state();
  }

  performGameAction(gameId: string, playerId: string, action: any) {
    const game = this.getGame(gameId);
    const actionResult = game.performAction(playerId, action);

    /* Schedule cleanup 30s after game ends so spectators/clients can see game over */
    if (game.status === 'finished' && !this.cleanupTimers.has(gameId)) {
      this.scheduleCleanup(gameId, 30_000);
    }
    if (game.players.length === 0) {
      this.games.delete(gameId);
      this.cancelCleanup(gameId);
    }

    return actionResult;
  }

  listGames() {
    return [...this.games.values()]
      .map(game => game.summary());
  }

  createGameFromLobby(players) {
    const gameId = this.generateId();
    const game = new GameInstance(gameId, 20);

    for (const p of players) {
      game.addPlayer(
        p.id,
        p.name,
        p.selectedCharacterId || "fighter"
      );
    }

    this.games.set(gameId, game);

    return { gameId };
  }

  leaveGame(gameId: string, playerId: string) {
    const game = this.getGame(gameId);
    const result = game.leave(playerId);

    /* Check if all players are dead (everyone abandoned in a started game) */
    const allDead = game.started && game.players.length > 0 &&
      game.players.every((p: any) => p.isDead);

    // Clean up empty games immediately; finished games after a delay
    if (game.players.length === 0 || (allDead && game.spectators.length === 0)) {
      this.games.delete(gameId);
      this.cancelCleanup(gameId);
    } else if (game.status === 'finished' && !this.cleanupTimers.has(gameId)) {
      this.scheduleCleanup(gameId, 30_000);
    }
    return { ...result, state: game.state() };
  }

  reconnect(gameId: string, userId: string) {
    const game = this.getGame(gameId);
    return game.reconnect(userId);
  }

  spectate(gameId: string, userId: string, name: string, classType?: string) {
    const game = this.getGame(gameId);
    return game.addSpectator(userId, name, classType);
  }

  leaveSpectator(gameId: string, userId: string) {
    const game = this.getGame(gameId);
    return game.removeSpectator(userId);
  }

  updatePlayerClass(gameId: string, userId: string, classType: string) {
    const game = this.getGame(gameId);
    return game.updatePlayerClass(userId, classType);
  }

  setGameMode(gameId: string, gameMode: 'ffa' | 'teams') {
    const game = this.getGame(gameId);
    return game.setGameMode(gameMode);
  }

  /* ── Deferred cleanup helpers ── */
  private scheduleCleanup(gameId: string, delayMs: number) {
    const timer = setTimeout(() => {
      this.games.delete(gameId);
      this.cleanupTimers.delete(gameId);
    }, delayMs);
    this.cleanupTimers.set(gameId, timer);
  }

  private cancelCleanup(gameId: string) {
    const timer = this.cleanupTimers.get(gameId);
    if (timer) {
      clearTimeout(timer);
      this.cleanupTimers.delete(gameId);
    }
  }
}
