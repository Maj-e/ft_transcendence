import { Controller, Get, Post, Body } from '@nestjs/common';
import { GameService } from './game.service';

@Controller('game')
export class GameController {
  constructor(private readonly game: GameService) {}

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

  // @Post('move')
  // move(@Body() body: {x: number; y: number }) {
  //   return this.game.move(body.x, body.y);
  // }
}
