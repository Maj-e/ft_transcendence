import { Module } from '@nestjs/common';
import { GameModule } from './game/game.module';
import { LobbyController } from './lobby/lobby.controller';
import { LobbyManager } from './lobby/lobby.manager';

/* CharacterModule + TypeORM/SQLite removed:
 * better-sqlite3 requires glibc but the container runs Alpine (musl libc),
 * causing ERR_DLOPEN_FAILED on startup. The game runs fully in-memory via
 * game-logic/TurnManager — no database needed at runtime.
 * Re-enable when migrating to PostgreSQL with a glibc-based image. */

@Module({
  imports: [
    GameModule,
  ],
  controllers: [LobbyController],
  providers: [LobbyManager],
})
export class AppModule {}
