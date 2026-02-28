import { Controller, Get, Post, Body, Param, Headers, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { GameService } from './game.service';

/*
 * NOTE: No path prefix — the gateway already strips '/api/game',
 * so requests arrive here as '/create', '/join', '/state', etc.
 */
@Controller()
export class GameController {
  constructor(private readonly game: GameService) {}

  // TODO(auth): Restore when login system is integrated
  // private extractUserId(headers: any): string {
  //   const userId = headers['x-user-id'] || headers['authorization']?.split(' ')[1];
  //   if (!userId) {
  //     throw new BadRequestException('User ID is required in headers (X-User-Id)');
  //   }
  //   return userId;
  // }

  /** TEMP(no-auth): Generate a temporary userId from headers or fallback to a random one.
   *  Remove this method and uncomment extractUserId above when auth is ready. */
  private getTempUserId(headers: any): string {
    return headers['x-user-id'] || headers['authorization']?.split(' ')[1] || `anon-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  }

  @Post('create')
  create(@Body() body: { mapSize?: number; gameMode?: 'ffa' | 'teams' }) {
    const mapSize = body?.mapSize ?? 20;
    const result = this.game.createGame(mapSize);
    /* Only set mode on a freshly created room (not when one already exists) */
    if (!result.error && body?.gameMode) this.game.setGameMode(body.gameMode);
    return result;
  }

  // Legacy endpoints for backward compatibility
  @Get('state')
  getState() {
    return this.game.getState();
  }

  @Post('join')
  join(@Body() body: { name: string; classType: string; teamId?: string }, @Headers() headers: any) {
    // TODO(auth): Replace getTempUserId with extractUserId when login is integrated
    const userId = this.getTempUserId(headers);
    const { name, classType, teamId } = body;
    return this.game.joinGame(userId, name, classType);
  }

  @Post('start')
  start() {
    return this.game.startGame();
  }

  @Post('reset')
  reset() {
    return this.game.resetRoom();
  }

  @Post('action')
  performAction(@Body() body: { playerId: number; action: any }, @Headers() headers: any) {
    // TODO(auth): Replace getTempUserId with extractUserId when login is integrated
    const _userId = this.getTempUserId(headers);
    const result = this.game.performAction(body.playerId, body.action);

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

  @Post('leave')
  leave(@Body() body: { playerId: number }) {
    return this.game.leaveGame(body.playerId);
  }

  @Post('setMode')
  setMode(@Body() body: { gameMode: 'ffa' | 'teams' }) {
    return this.game.setGameMode(body.gameMode);
  }

  @Post('updateClass')
  updateClass(@Body() body: { playerId: number; classType: string }) {
    return this.game.updatePlayerClass(body.playerId, body.classType);
  }

  @Post('spectate')
  spectate(@Body() body: { name: string; classType: string }) {
    return this.game.joinSpectator(body.name, body.classType);
  }

  @Post('spectate/leave')
  spectateLeave(@Body() body: { spectatorId: number }) {
    return this.game.leaveSpectator(body.spectatorId);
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
    // TODO(auth): Replace getTempUserId with extractUserId when login is integrated
    const userId = this.getTempUserId(headers);
    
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
