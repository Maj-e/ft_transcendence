// backend/services/friends/src/friends.module.ts
//
// FRIENDS MODULE — Root module del servicio Friends.

import { Module, OnModuleInit, Logger } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { databaseConfig, validateDatabaseConfig } from "./config/database.config";
import { FriendshipEntity } from "./entities/friendship.entity";
import { FriendsController } from "./friends.controller";
import { FriendsService } from "./friends.service";

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => {
        validateDatabaseConfig();
        return databaseConfig;
      },
    }),
    TypeOrmModule.forFeature([FriendshipEntity]),
  ],
  controllers: [FriendsController],
  providers: [FriendsService],
  exports: [FriendsService],
})
export class FriendsModule implements OnModuleInit {
  private readonly logger = new Logger(FriendsModule.name);

  constructor(private readonly dataSource: DataSource) {}

  async onModuleInit() {
    // Create bidirectional unique index — prevents A→B AND B→A duplicates at DB level.
    // LEAST/GREATEST ensures the ordered pair is always the same regardless of direction.
    try {
      await this.dataSource.query(`
        CREATE UNIQUE INDEX IF NOT EXISTS "IDX_friendship_bidirectional"
        ON "friendships" (
          LEAST("requesterId"::text, "addresseeId"::text),
          GREATEST("requesterId"::text, "addresseeId"::text)
        )
      `);
      this.logger.log('Bidirectional unique index ensured');
    } catch (error: any) {
      this.logger.warn(`Could not create bidirectional index: ${error.message}`);
    }
    this.logger.log('Module initialized successfully');
  }
}
