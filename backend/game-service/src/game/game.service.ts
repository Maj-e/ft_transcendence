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
    this.turnManager = new TurnManager([], map);
  }

  // Legacy methods for backward compatibility
  joinGame(name: string, classType: string) {
    // Validate unique name
    if (!this.turnManager.isValidName(name)) {
      return {
        error: 'Name already taken',
        playerId: null,
        gameState: null,
      };
    }

    const player = CharacterFactory.create(classType, name);

    player.id = `p${this.nextPlayerId++}`;
    player.position = this.turnManager.generateRandomPosition();

    this.turnManager.addPlayer(player);
    return {
      playerId: player.id,
      gameState: this.turnManager.getGameState(),
    }
  }

  getState() {
    return this.turnManager.getGameState();
  }

  performAction(playerId: string, action: any) {
    return this.turnManager.performAction(playerId, action);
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
    
    if (!game.isPlayerTurn(playerId)) {
      return {
        success: false,
        error: 'Not your turn',
      };
    }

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
