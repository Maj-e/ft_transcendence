import { Module } from '@nestjs/common';
import { GameModule } from './game/game.module';
import { LobbyController } from './lobby/lobby.controller';
import { LobbyManager } from './lobby/lobby.manager';

@Module({
  imports: [
    GameModule,
    /* CharacterModule + TypeORM/SQLite removed:
     * better-sqlite3 native binary requires glibc which is not available
     * on Alpine Linux (musl). The game service runs fully in-memory so
     * no database is needed. Re-enable if persistence is required,
     * switching to sql.js (pure-JS) or PostgreSQL. */
  ],
  controllers: [LobbyController],
  providers: [LobbyManager],
})
export class AppModule {}
