import { Injectable } from '@nestjs/common';
import { TurnManager, CharacterFactory, getSpell } from '@game/logic';
import { map } from '@game/logic';
import { GameInstance } from './game.instance';
import { CharacterService } from '../character/character.service';

//  Temporary TEAMS
const TEAMS = ['red', 'blue'];

@Injectable()
export class GameService {
  private games = new Map<string, GameInstance>();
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

  constructor(private readonly characterService: CharacterService) {}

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
    const coalitionInfo = await this.characterService.resolveUserCoalition(userId);
    return game.addPlayer(userId, name, classType, coalitionInfo);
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

    if (game.status === 'finished')
      this.games.delete(gameId);
    if (game.players.length === 0)
      this.games.delete(gameId);

    return actionResult;
  }

  listGames() {
    return [...this.games.values()]
      .map(game => game.summary())
      .filter(g => g.status !== 'finished');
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
    return game.leave(playerId);
  }

  reconnect(gameId: string, userId: string) {
    const game = this.getGame(gameId);
    return game.reconnect(userId);
  }

  spectate(gameId: string, userId: string, name: string) {
    const game = this.getGame(gameId);
    return game.addSpectator(userId, name);
  }

  leaveSpectator(gameId: string, userId: string) {
    const game = this.getGame(gameId);
    return game.removeSpectator(userId);
  }
}
