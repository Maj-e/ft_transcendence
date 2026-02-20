import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CharacterModule } from './character/character.module';
import { GameModule } from './game/game.module';
import { LobbyController } from './lobby/lobby.controller';
import { LobbyManager } from './lobby/lobby.manager';
import { ShopModule } from './shop/shop.module';

@Module({
  imports: [
    GameModule,
    CharacterModule,
    ShopModule,
    
    // 🧪 Base de datos de prueba con SQLite (sin servidor)
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: ':memory:', // Base de datos en memoria (se borra al reiniciar)
      // database: 'dev.db', // Descomentar para persistir en archivo
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true,
    }),
    
    // 🚀 Configuración de producción con PostgreSQL (descomentar cuando esté disponible)
    // TypeOrmModule.forRoot({
    //   type: 'postgres',
    //   host: 'localhost',
    //   port: 5432,
    //   username: 'your_user',
    //   password: 'your_password',
    //   database: 'transcendence_game',
    //   entities: [__dirname + '/**/*.entity{.ts,.js}'],
    //   synchronize: true, // ⚠️ Solo en desarrollo
    // }), 
  ],
  controllers: [LobbyController],
  providers: [LobbyManager],
})
export class AppModule {}
