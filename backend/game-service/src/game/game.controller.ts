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
  create(@Body() body: { mapSize?: number; gameMode?: 'ffa' | 'teams' | 'coalitions' }) {
    const mapSize = body?.mapSize ?? 20;
    const gameMode = body?.gameMode ?? 'ffa';

    return this.game.createGame(mapSize, gameMode);
  }

  @Post('create-local')
  async createLocal(
    @Body() body: { name: string; classType: string; characterId?: string; enemyCount?: number; mapSize?: number },
    @Headers() headers: any,
  ) {
    const userId = this.getTempUserId(headers);
    if (!body?.name || !body?.classType) {
      throw new BadRequestException('name and classType are required');
    }
    return this.game.createLocalGame(
      userId,
      body.name,
      body.classType,
      body.enemyCount ?? 3,
      body.characterId,
      body.mapSize ?? 20,
    );
  }

  @Get()
  listGames(){
    return this.game.listGames();
  }

  @Post(':gameId/join')
  async join(
    @Param('gameId') gameId: string,
    @Body() body: { name: string; classType: string; characterId?: string },
    @Headers() headers: any
  ) {
    const userId = this.getTempUserId(headers);
    if (!body?.name || !body?.classType) {
      throw new BadRequestException('name and classType are required');
    }
    return this.game.joinGame(gameId, userId, body.name, body.classType, body.characterId);
  }

  @Post(':gameId/start')
  start(@Param('gameId') gameId: string) {
    return this.game.startGame(gameId);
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
  performGameAction(@Param('gameId') gameId: string, @Body() body: any, @Headers() headers: any) {
    // TODO(auth): Replace getTempUserId with extractUserId when login is integrated
    const userId = this.getTempUserId(headers);
    
    const gameState = this.game.getGameState(gameId);
    if (!gameState) {
      throw new NotFoundException('Game not found');
    }

    const result = this.game.performGameAction(gameId, userId, body.action);

    return {
      ...result,
      gameState: this.game.getGameState(gameId) ?? result.gameState,
    };
  }

  @Post(':gameId/leave')
  leave(@Param('gameId') gameId: string,@Headers() headers: any) {
      const userId = this.getTempUserId(headers);
      return this.game.leaveGame(gameId, userId);
  }

  @Get(':gameId/reconnect')
    reconnect(@Param('gameId') gameId: string, @Headers() headers: any) {
      const userId = this.getTempUserId(headers);
      return this.game.reconnect(gameId, userId);
  }

  @Post(':gameId/spectate')
  spectate(@Param('gameId') gameId: string, @Body() body: { name: string; classType?: string }, @Headers() headers: any) {
    const userId = this.getTempUserId(headers);
    return this.game.spectate(gameId, userId, body.name, body.classType);
  }

  @Post(':gameId/spectate/leave')
  leaveSpectator(@Param('gameId') gameId: string, @Headers() headers: any) {
    const userId = this.getTempUserId(headers);
    return this.game.leaveSpectator(gameId, userId);
  }

  @Post(':gameId/updateClass')
  updateClass(
    @Param('gameId') gameId: string,
    @Body() body: { classType: string; characterId?: string },
    @Headers() headers: any
  ) {
    const userId = this.getTempUserId(headers);
    return this.game.updatePlayerClass(gameId, userId, body.classType, body.characterId);
  }

  @Post(':gameId/setMode')
  setMode(
    @Param('gameId') gameId: string,
    @Body() body: { gameMode: 'ffa' | 'teams' }
  ) {
    return this.game.setGameMode(gameId, body.gameMode);
  }

  @Post(':gameId/abandon')
  abandon(@Param('gameId') gameId: string, @Headers() headers: any) {
    const userId = this.getTempUserId(headers);
    return this.game.leaveGame(gameId, userId);
  }

}
