import { Controller, Get, Post, Body } from '@nestjs/common';
import { GameService } from './game.service';

@Controller('game')
export class GameController {
  constructor(private readonly game: GameService) {}

  @Get('state')
  getState() {
    return (this.game.getState());
  }

  @Post('action')
  performAction(@Body() body: { playerId: string; action: any }) {
    const { playerId, action } = body;
    const result = this.game.performAction(playerId, action);

    //  Always return updated state
    return {
      result,
      gameState: this.game.getState(),
    };
  }

  // @Post('move')
  // move(@Body() body: {x: number; y: number }) {
  //   return this.game.move(body.x, body.y);
  // }
}
