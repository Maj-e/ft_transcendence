import { Controller, Get, Post, Body, Param, Headers, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { GameService } from './game.service';

/*
 * NOTE: No path prefix — the gateway already strips '/api/game',
 * so requests arrive here as '/create', '/join', '/state', etc.
 */
@Controller()
export class GameController {
  constructor(private readonly game: GameService) {}

  private extractUserId(headers: any): string {
    const userId = headers['x-user-id'] || headers['authorization']?.split(' ')[1];
    if (!userId) {
      throw new BadRequestException('User ID is required in headers (X-User-Id)');
    }
    return userId;
  }

  @Post('create')
  create(@Body() body: { mapSize?: number }) {
    const mapSize = body?.mapSize ?? 20;
    return this.game.createGame(mapSize);
  }

  // Legacy endpoints for backward compatibility
  @Get('state')
  getState() {
    return this.game.getState();
    return this.game.getState();
  }

  @Post('join')
  join(@Body() body: { name: string; classType: string }, @Headers() headers: any) {
    const userId = this.extractUserId(headers);
    const { name, classType } = body;
    return this.game.joinGame(userId, name, classType);
  }

  @Post('start')
  start() {
    return this.game.startGame();
  }

  @Post('start')
  start() {
    return this.game.startGame();
  }

  @Post('action')
  performAction(@Body() body: { playerId: string; action: any }, @Headers() headers: any) {
    const userId = this.extractUserId(headers);
    const result = this.game.performAction(userId, body.action);

    //  Return result directly with game state embedded
    return {
      ...result,
      gameState: this.game.getState(),
    };
  }

  @Post('abandon')
  abandon(@Body() body: { playerId: number }) {
    return this.game.abandonPlayer(body.playerId);
  }

  @Post('chat')
  chat(@Body() body: { sender: string; text: string }) {
    return this.game.addChatMessage(body.sender, body.text);
  }
  // New instance-based endpoints
  @Get(':gameId/state')
  getGameState(@Param('gameId') gameId: string) {
    const state = this.game.getGameState(gameId);
    if (!state) {
      throw new NotFoundException('Game not found');
    }
    return state;
  }

  @Post(':gameId/action')
  performGameAction(@Param('gameId') gameId: string, @Body() body: { playerId: string; action: any }, @Headers() headers: any) {
    const userId = this.extractUserId(headers);
    
    const gameState = this.game.getGameState(gameId);
    if (!gameState) {
      throw new NotFoundException('Game not found');
    }

    const result = this.game.performGameAction(gameId, userId, body.action);

    return {
      ...result,
      gameState: this.game.getGameState(gameId),
    };
  }
}
