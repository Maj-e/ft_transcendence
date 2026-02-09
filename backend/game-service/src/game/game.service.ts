import { Injectable } from '@nestjs/common';
import TurnManager from '../../../game-logic/srcs/systems/gameMechanics/turnManager';

@Injectable()
export class GameService {
  private turnManager: any;

  constructor() {
    this.turnManager = new TurnManager([
      {id: 'p1', name: 'Alice', position: {x:0,y:0}, currentHP:100 },
      {id: 'p2', name: 'Bob', position: {x:1,y:0}, currentHP:100 },
    ]);
  }

  getState() {
    return this.turnManager.getGameState();
  }

  performAction(playerId: string, action: any) {
    return this.turnManager.performAction(playerId, action);
  }

/*
  move(x: number, y: number) {
    const dx = Math.abs(x - this.player.position.x);
    const dy = Math.abs(y - this.player.position.y);

    if (dx + dy !== 1) {
      return { ok: false, error: 'Invalid move' };
    }

    this.player.position = { x, y };
    return { ok: true, position: this.player.position };
  }*/
}
