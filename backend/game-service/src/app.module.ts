import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CharacterModule } from './character/character.module';
import { GameModule } from './game/game.module';
import { LobbyController } from './lobby/lobby.controller';
import { LobbyManager } from './lobby/lobby.manager';

@Module({
  imports: [
    GameModule,
    CharacterModule,
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'your_user',
      password: 'your_password',
      database: 'transcendence_game',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true, // ⚠️ Solo en desarrollo
    }), 
  ],
  controllers: [LobbyController],
  providers: [LobbyManager],
})
export class AppModule {}
