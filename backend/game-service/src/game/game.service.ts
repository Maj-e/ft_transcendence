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
  private chatMessages: Array<{
    id: number;
    sender: string;
    text: string;
    timestamp: number;
  }> = [];
  private chatId = 0;
  private games = new Map<string, GameInstance>();

  constructor() {
    this.gameId = this.generateId();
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
    this.hostPlayerId = null;
    this.chatMessages = [];
    this.chatId = 0;
    return {
      gameId: this.gameId,
      mapSize,
      status: 'waiting',
    };
  }

  joinGame(userId: string, name: string, classType: string) {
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

  /** Mark a player as dead (abandoned) and skip their turn if active */
  abandonPlayer(playerId: number) {
    const player = this.turnManager.players.find((p: any) => p.id === playerId);
    if (!player) return { success: false, message: 'Player not found' };
    player.currentHP = 0;
    player.isDead = true;
    // If it was this player's turn, advance to next
    if (this.started && this.turnManager.activePlayer?.id === playerId) {
      this.turnManager.nextTurn();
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
      initiativeRolls: (this.turnManager._lastInitiativeRolls ?? []).map((r: any) => ({
        ...r,
        classType: this.playerClasses[r.id] || 'fighter',
      })),
      chatMessages: this.chatMessages,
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
    const actionResult = game.performAction(playerId, action);

    if (game.turnManager.gameOver)
      this.games.delete(gameId);
    return actionResult;
  }

  addChatMessage(sender: string, text: string) {
    this.chatMessages.push({
      id: this.chatId++,
      sender,
      text,
      timestamp: Date.now(),
    });
    // Keep last 100 messages
    if (this.chatMessages.length > 100) {
      this.chatMessages.splice(0, this.chatMessages.length - 100);
    }
    return { success: true, messages: this.chatMessages };
  }

  listGames() {
    return [...this.games.keys()].map(gameId => ({
      gameId,
      activePlayerId: this.games.get(gameId)?.activePlayerId,
      playerCount: this.games.get(gameId)?.players.length || 0,
    }));
  }
}
