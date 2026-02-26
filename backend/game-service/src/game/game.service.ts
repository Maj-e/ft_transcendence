import { Injectable } from '@nestjs/common';
import { TurnManager, CharacterFactory } from '@game/logic';
import { map } from '@game/logic';
import { GameInstance } from './game.instance';


@Injectable()
export class GameService {
  private turnManager: TurnManager;
  private nextPlayerId = 1;
  private gameId: string;
  private playerClasses: Record<number, string> = {};
  private started = false;
  private hostPlayerId: number | null = null;
  private resetScheduled = false;
  private gameOverAt: number | null = null;
  private gameMode: 'ffa' | 'teams' | null = null;
  private games = new Map<string, GameInstance>();
  private spectators: Array<{ id: number; name: string; classType: string }> = [];
  private nextSpectatorId = 10000;

  constructor() {
    this.gameId = this.generateId();
    this.gameId = this.generateId();
    this.turnManager = new TurnManager([], map);
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  createGame(mapSize: number = 20) {
    /* Prevent creating a new room while one already has players or is in progress */
    if (this.turnManager.players.length > 0 || this.started) {
      return {
        gameId: this.gameId,
        mapSize,
        status: this.started ? 'in-progress' : 'waiting',
        error: 'A game room already exists',
      };
    }
    this.gameId = this.generateId();
    this.turnManager = new TurnManager([], map);
    this.nextPlayerId = 1;
    this.playerClasses = {};
    this.started = false;
    this.hostPlayerId = null;
    this.gameMode = null;
    return {
      gameId: this.gameId,
      mapSize,
      status: 'waiting',
    };
  }

  joinGame(userId: string, name: string, classType: string, teamId?: string) {
    if (!this.turnManager.isValidName(name)) {
      return {
        error: 'Name already taken',
        playerId: null,
        gameState: null,
      };
    }

    const player = CharacterFactory.create(classType, name);
    const id = this.nextPlayerId++;
    player.id = id;
    player.position = this.turnManager.generateRandomPosition();
    if (teamId) player.teamId = teamId;
    this.playerClasses[id] = classType;
    this.turnManager.addPlayer(player);

    // First player to join is the host
    if (this.hostPlayerId === null) {
      this.hostPlayerId = id;
    }

    return {
      playerId: id,
      gameState: this.getState(),
    };
  }

  startGame() {
    /* Guard: if already started, return current state without re-rolling */
    if (this.started) {
      return {
        success: true,
        gameState: this.getState(),
        initiativeRolls: (this.turnManager._lastInitiativeRolls ?? []).map((r: any) => ({
          ...r,
          classType: this.playerClasses[r.id] || 'fighter',
        })),
      };
    }
    if (this.turnManager.players.length < 2) {
      return { success: false, message: 'Need at least 2 players' };
    }
    // Roll initiative to determine turn order (d20 + dex modifier)
    const initResult = this.turnManager.rollInitiative(
      this.turnManager.players,
    ) as unknown as { players: any[]; rolls: any[] };
    this.turnManager.players = initResult.players;
    this.turnManager.currentIndex = 0;
    this.started = true;
    return {
      success: true,
      gameState: this.getState(),
      initiativeRolls: (this.turnManager._lastInitiativeRolls ?? []).map((r: any) => ({
        ...r,
        classType: this.playerClasses[r.id] || 'fighter',
      })),
    };
  }

  /**
   * Leave the game BEFORE it has started (lobby phase).
   * Removes the player entirely from the players array.
   * If the leaving player is the host, transfers host to the next player.
   * If no players remain, resets the room so a new game can be created.
   */
  leaveGame(playerId: number) {
    const idx = this.turnManager.players.findIndex((p: any) => p.id === playerId);
    if (idx === -1) return { success: false, message: 'Player not found' };

    /* Remove the player from the array */
    this.turnManager.players.splice(idx, 1);
    delete this.playerClasses[playerId];

    /* Host transfer */
    if (this.hostPlayerId === playerId) {
      if (this.turnManager.players.length > 0) {
        this.hostPlayerId = this.turnManager.players[0].id;
      } else {
        this.hostPlayerId = null;
      }
    }

    /* If nobody remains, reset the room entirely */
    if (this.turnManager.players.length === 0) {
      this.resetRoom();
      return { success: true, message: 'Room reset (no players left)', gameState: null };
    }

    return { success: true, gameState: this.getState() };
  }

  /** Set the game mode (ffa or teams) — called by host before starting */
  setGameMode(mode: 'ffa' | 'teams') {
    this.gameMode = mode;
    return { success: true, gameMode: this.gameMode };
  }

  /** Mark a player as dead (abandoned) and skip their turn if active */
  abandonPlayer(playerId: number) {
    /* If the game hasn't started yet, use leaveGame instead (clean removal) */
    if (!this.started) {
      return this.leaveGame(playerId);
    }

    const player = this.turnManager.players.find((p: any) => p.id === playerId);
    if (!player) return { success: false, message: 'Player not found' };
    player.currentHP = 0;
    player.isDead = true;
    // If it was this player's turn, advance to next
    if (this.turnManager.activePlayer?.id === playerId) {
      this.turnManager.nextTurn();
    }

    /* Host transfer if the host abandoned */
    if (this.hostPlayerId === playerId) {
      const alive = this.turnManager.players.filter((p: any) => !p.isDead);
      this.hostPlayerId = alive.length > 0 ? alive[0].id : null;
    }

    /* If only 1 alive player remains, mark game as over and schedule reset */
    const alive = this.turnManager.players.filter((p: any) => !p.isDead);
    if (alive.length <= 1 && this.turnManager.players.length > 1) {
      this.turnManager.gameOver = true;
      if (!this.resetScheduled) {
        this.resetScheduled = true;
        this.gameOverAt = Date.now();
        setTimeout(() => this.resetRoom(), 20_000);
      }
    } else if (alive.length === 0) {
      if (!this.resetScheduled) {
        this.resetScheduled = true;
        this.gameOverAt = Date.now();
        setTimeout(() => this.resetRoom(), 3_000);
      }
    }

    return { success: true, gameState: this.getState() };
  }

  getState() {
    const base = this.turnManager.getGameState();
    // Enrich state with fields the frontend needs
    return {
      ...base,
      gameOver: this.turnManager.gameOver,
      gameId: this.gameId,
      started: this.started,
      hostPlayerId: this.hostPlayerId,
      gameMode: this.gameMode,
      gameOverAt: this.gameOverAt,
      spectators: this.spectators,
      initiativeRolls: (this.turnManager._lastInitiativeRolls ?? []).map((r: any) => ({
        ...r,
        classType: this.playerClasses[r.id] || 'fighter',
      })),
      players: base.players.map((p: any) => {
        // Get the actual player object for hasMoved/hasCommitted and stats
        const actual = this.turnManager.players.find(
          (pl: any) => pl.id === p.id,
        );
        return {
          ...p,
          classType: this.playerClasses[p.id] || 'fighter',
          alive: !p.isDead,
          hasMoved: actual?.hasMoved ?? false,
          hasCommitted: actual?.hasCommitted ?? false,
          moveCount: actual?.moveCount ?? 0,
          // Stats the frontend may need
          str: actual?.str ?? 5,
          dex: actual?.dex ?? 5,
          con: actual?.con ?? 5,
          int: actual?.int ?? 5,
          melee: actual?.melee ?? 0,
          ranged: actual?.ranged ?? 0,
          magic: actual?.magic ?? 0,
          actionPoints: actual?.actionPoints ?? 1,
          magicPoints: actual?.magicPoints ?? 0,
          maxMagicPoints: actual?.maxMagicPoints ?? 0,
          spells: actual?.spells ?? [],
          talents: actual?.talents ?? [],
          buffs: actual?.buffs ?? [],
          cooldowns: actual?.cooldowns ?? {},
          teamId: actual?.teamId ?? null,
        };
      }),
    };
  }

  performAction(playerId: number, action: any) {
    if (!this.started) {
      return { success: false, message: 'Game not started yet' };
    }
    // Delegate to TurnManager — it handles move, attack, endTurn, changeWeapon
    const result = this.turnManager.performAction(playerId, action);

    /* Auto-reset the room after a delay when the game ends */
    if (this.turnManager.gameOver && !this.resetScheduled) {
      this.resetScheduled = true;
      this.gameOverAt = Date.now();
      setTimeout(() => this.resetRoom(), 20_000); // 20s grace period
    }
    return result;
  }

  // New instance-based methods
  registerGame(gameId: string, game: GameInstance) {
    this.games.set(gameId, game);
  }

  getGame(gameId: string): GameInstance {
    const game = this.games.get(gameId);
    if (!game) {
      throw new Error(`Game ${gameId} not found`);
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

    if (game.turnManager.gameOver)
      this.games.delete(gameId);
    return actionResult;
  }

  /** Register a spectator — they don't become players */
  joinSpectator(name: string, classType: string) {
    const id = this.nextSpectatorId++;
    this.spectators.push({ id, name, classType });
    return { spectatorId: id, gameState: this.getState() };
  }

  /** Remove a spectator */
  leaveSpectator(spectatorId: number) {
    this.spectators = this.spectators.filter((s) => s.id !== spectatorId);
    return { success: true };
  }

  /** Reset the singleton game room — frees it for a new game */
  resetRoom() {
    this.turnManager = new TurnManager([], map);
    this.nextPlayerId = 1;
    this.playerClasses = {};
    this.started = false;
    this.hostPlayerId = null;
    this.gameMode = null;
    this.resetScheduled = false;
    this.gameOverAt = null;
    this.spectators = [];
    this.nextSpectatorId = 10000;
    this.gameId = this.generateId();

    /* Clear chat microservice */
    fetch('http://chat:3000/messages', { method: 'DELETE' }).catch(() => {});

    return { success: true, message: 'Room has been reset' };
  }

  listGames() {
    return [...this.games.keys()].map(gameId => ({
      gameId,
      activePlayerId: this.games.get(gameId)?.activePlayerId,
      playerCount: this.games.get(gameId)?.players.length || 0,
    }));
  }
}
