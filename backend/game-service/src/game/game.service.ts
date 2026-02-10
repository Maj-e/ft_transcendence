import { Injectable } from '@nestjs/common';
import { TurnManager, CharacterFactory } from '@game/logic';
import { map } from '@game/logic';


@Injectable()
export class GameService {
  private turnManager: TurnManager;
  private nextPlayerId = 1;

  constructor() {
    this.turnManager = new TurnManager([], map);
  }

  joinGame(name: string, classType: string) {
    // Validate unique name
    if (!this.turnManager.isValidName(name)) {
      return {
        error: 'Name already taken',
        playerId: null,
        gameState: null,
      };
    }

    const player = CharacterFactory.create(classType, name);

    player.id = `p${this.nextPlayerId++}`;
    player.position = this.turnManager.generateRandomPosition();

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

}
