import { Module } from '@nestjs/common';
import { GameModule } from './game/game.module';
import { LobbyController } from './lobby/lobby.controller';
import { LobbyManager } from './lobby/lobby.manager';

@Module({
  imports: [GameModule],
  controllers: [LobbyController],
  providers: [LobbyManager],
})
export class AppModule {}
