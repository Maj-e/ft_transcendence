import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { GameService } from './game.service';

@Controller('game')
export class GameController {
  constructor(private readonly game: GameService) {}

  // Legacy endpoints for backward compatibility
  @Get('state')
  getState() {
    return (this.game.getState());
  }

  @Post('join')
  join(@Body() body: { name: string; classType: string }) {
    const { name, classType } = body;
    return this.game.joinGame(name, classType);
  }

  @Post('action')
  performAction(@Body() body: { playerId: string; action: any }) {
    const { playerId, action } = body;
    const result = this.game.performAction(playerId, action);

    //  Return result directly with game state embedded
    return {
      ...result,
      gameState: this.game.getState(),
    };
  }

  // New instance-based endpoints
  @Get(':gameId/state')
  getGameState(@Param('gameId') gameId: string) {
    return this.game.getGameState(gameId);
  }

  @Post(':gameId/action')
  performGameAction(
    @Param('gameId') gameId: string,
    @Body() body: { playerId: string; action: any }
  ) {
    const { playerId, action } = body;
    const result = this.game.performGameAction(gameId, playerId, action);
    
    return {
      ...result,
      gameState: this.game.getGameState(gameId),
    };
  }

}
