import { Injectable } from '@nestjs/common';
import { TurnManager, CharacterFactory } from '@game/logic';


@Injectable()
export class GameService {
  private turnManager: TurnManager;
  private nextPlayerId = 1;

  constructor() {
    this.turnManager = new TurnManager([]);
  }

  joinGame(name: string, classType: string) {
    const player = CharacterFactory.create(classType, name);

    player.id = `p${this.nextPlayerId++}`;
    player.position = { x: 0, y: 0 };

    this.turnManager.addPlayer(player);
    return {
      playerId: player.id,
      gameState: this.turnManager.getGameState(),
    }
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
