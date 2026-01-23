/*Módulo raíz, importa todos los módulos (HealthModule, GameModule)*/
import { Module } from '@nestjs/common';
import { HealthModule } from './health/health.module';
// import { GameModule } from './game/game.module'; // de momento puedes comentar

@Module({
  imports: [HealthModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
