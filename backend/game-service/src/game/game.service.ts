import { Injectable } from '@nestjs/common';
import { TurnManager, CharacterFactory } from '@game/logic';
import { map } from '@game/logic';
import { GameInstance } from './game.instance';


@Injectable()
export class GameService {
  private turnManager: TurnManager;
  private nextPlayerId = 1;
  private games = new Map<string, GameInstance>();

  constructor() {
    this.gameId = this.generateId();
    this.turnManager = new TurnManager([], map);
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  createGame(mapSize: number = 20) {
    this.gameId = this.generateId();
    this.turnManager = new TurnManager([], map);
    this.nextPlayerId = 1;
    this.playerClasses = {};
    this.started = false;
    return {
      gameId: this.gameId,
      mapSize,
      status: 'waiting',
    };
  }

  // Legacy methods for backward compatibility
  joinGame(userId: string, name: string, classType: string) {
    // Validate unique name
    if (!this.turnManager.isValidName(name)) {
      return {
        error: 'Name already taken',
        playerId: null,
        gameState: null,
      };
    }

    const player = CharacterFactory.create(classType, name);

    player.id = userId;
    player.position = this.turnManager.generateRandomPosition();
    this.playerClasses[id] = classType;
    this.turnManager.addPlayer(player);

    return {
      playerId: id,
      gameState: this.getState(),
    };
  }

  startGame() {
    if (this.turnManager.players.length < 2) {
      return { success: false, message: 'Need at least 2 players' };
    }
    // Roll initiative to determine turn order (d20 + dex modifier)
    const initiativeResult = this.turnManager.rollInitiative(
      this.turnManager.players,
    );
    this.turnManager.players = initiativeResult.players;
    this.turnManager.currentIndex = 0;
    this.started = true;
    return {
      success: true,
      gameState: this.getState(),
      initiativeRolls: this.turnManager._lastInitiativeRolls ?? [],
    };
  }

  getState() {
    const base = this.turnManager.getGameState();
    // Enrich state with fields the frontend needs
    return {
      ...base,
      gameId: this.gameId,
      started: this.started,
      initiativeRolls: this.turnManager._lastInitiativeRolls ?? [],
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

    return game.performAction(playerId, action);
  }

  listGames() {
    return [...this.games.keys()].map(gameId => ({
      gameId,
      activePlayerId: this.games.get(gameId)?.activePlayerId,
      playerCount: this.games.get(gameId)?.players.length || 0,
    }));
  }
}
