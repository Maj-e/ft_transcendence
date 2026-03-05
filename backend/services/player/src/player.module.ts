// backend/services/player/src/player.module.ts

import { Module, OnModuleInit, Logger } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { databaseConfig, validateDatabaseConfig } from "./config/database.config";
import { CharacterEntity } from "./entities/character.entity";
import { PlayerController } from "./player.controller";
import { PlayerService } from "./player.service";
import { CatalogService } from "./catalog/catalog.service";

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => {
        validateDatabaseConfig();
        return databaseConfig;
      },
    }),
    TypeOrmModule.forFeature([CharacterEntity]),
  ],
  controllers: [PlayerController],
  providers: [PlayerService, CatalogService],
  exports: [PlayerService],
})
export class PlayerModule implements OnModuleInit {
  private readonly logger = new Logger(PlayerModule.name);

  onModuleInit() {
    this.logger.log("Module initialized successfully");
  }
}
