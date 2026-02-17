import { Controller, Get, Post, Body } from '@nestjs/common';
import { GameService } from './game.service';

/*
 * NOTE: No path prefix — the gateway already strips '/api/game',
 * so requests arrive here as '/create', '/join', '/state', etc.
 */
@Controller()
export class GameController {
  constructor(private readonly game: GameService) {}

  @Post('create')
  create(@Body() body: { mapSize?: number }) {
    const mapSize = body?.mapSize ?? 20;
    return this.game.createGame(mapSize);
  }

  @Get('state')
  getState() {
    return this.game.getState();
  }

  @Post('join')
  join(@Body() body: { name: string; classType: string }) {
    const { name, classType } = body;
    return this.game.joinGame(name, classType);
  }

  @Post('start')
  start() {
    return this.game.startGame();
  }

  @Post('action')
  performAction(@Body() body: { playerId: number; action: any }) {
    const { playerId, action } = body;
    const result = this.game.performAction(playerId, action);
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
}
