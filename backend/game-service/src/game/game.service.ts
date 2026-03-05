import { Injectable, NotFoundException, OnModuleInit, Logger } from '@nestjs/common';
import { TurnManager, CharacterFactory, getSpell } from '@game/logic';
import { map } from '@game/logic';
import { GameInstance } from './game.instance';

//  Temporary TEAMS
const TEAMS = ['red', 'blue'];

@Injectable()
export class GameService implements OnModuleInit {
  private readonly logger = new Logger(GameService.name);
  private games = new Map<string, GameInstance>();
  private cleanupTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly playerServiceUrl =
    process.env.PLAYER_SERVICE_URL ?? 'http://player:3000';
  private readonly serviceSecret =
    process.env.INTERNAL_SERVICE_SECRET ?? '';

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

  constructor() {}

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

  /**
   * Create a local (single-player) game: create instance, join the human,
   * spawn AI enemies, and auto-start the game.
   */
  async createLocalGame(
    userId: string,
    name: string,
    classType: string,
    enemyCount: number = 3,
    characterId?: string,
    mapSize: number = 20,
  ) {
    const gameId = this.generateId();
    const game = new GameInstance(gameId, mapSize, 'ffa');
    this.games.set(gameId, game);

    // Join the human player
    let dbCharacter: any = null;
    if (characterId) {
      dbCharacter = await this.fetchCharacter(characterId, userId);
    }
    const joinResult = game.addPlayer(userId, name, classType, null, dbCharacter);
    if (!joinResult.success) {
      this.games.delete(gameId);
      return joinResult;
    }

    // Spawn AI enemies
    game.spawnEnemies(Math.min(enemyCount, 5));

    // Auto-start the game (rolls initiative + runs AI turns if first)
    const startResult = game.start();
    if (!startResult.success) {
      this.games.delete(gameId);
      return startResult;
    }

    return {
      gameId,
      status: 'in-game',
      ...startResult,
    };
  }

  async joinGame(gameId: string, userId: string, name: string, classType: string, characterId?: string) {
    const game = this.getGame(gameId);

    let dbCharacter: any = null;
    if (characterId) {
      dbCharacter = await this.fetchCharacter(characterId, userId);
    }

    return game.addPlayer(userId, name, classType, null, dbCharacter);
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

  async updatePlayerClass(gameId: string, userId: string, classType: string, characterId?: string) {
    const game = this.getGame(gameId);

    let dbCharacter: any = null;
    if (characterId) {
      dbCharacter = await this.fetchCharacter(characterId, userId);
    }

    return game.updatePlayerClass(userId, classType, dbCharacter);
  }

  setGameMode(gameId: string, gameMode: 'ffa' | 'teams') {
    const game = this.getGame(gameId);
    return game.setGameMode(gameMode);
  }

  /* ── Fetch character from player-service ── */
  private async fetchCharacter(characterId: string, userId: string): Promise<any | null> {
    const url = `${this.playerServiceUrl}/characters/${encodeURIComponent(characterId)}`;
    const headers: Record<string, string> = {};
    if (this.serviceSecret) {
      headers['x-service-secret'] = this.serviceSecret;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(url, { headers, signal: controller.signal });
      clearTimeout(timeout);

      if (!response.ok) {
        this.logger.warn(
          `Player service responded ${response.status} for character ${characterId}`,
        );
        return null;
      }

      const character = await response.json();
      if (character.userId !== userId) {
        this.logger.warn(
          `Character ${characterId} does not belong to user ${userId}`,
        );
        return null;
      }

      return character;
    } catch (error: any) {
      clearTimeout(timeout);
      this.logger.warn(
        `Unable to fetch character ${characterId}: ${error?.message ?? error}`,
      );
      return null;
    }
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
