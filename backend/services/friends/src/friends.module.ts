// backend/services/friends/src/friends.module.ts
//
// FRIENDS MODULE — Root module del servicio Friends.

import { Module, OnModuleInit } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { databaseConfig, validateDatabaseConfig } from "./config/database.config";
import { FriendshipEntity } from "./entities/friendship.entity";
import { FriendsController } from "./friends.controller";
import { FriendsService } from "./friends.service";

@Module({
  imports: [
    TypeOrmModule.forRoot(databaseConfig),
    TypeOrmModule.forFeature([FriendshipEntity]),
  ],
  controllers: [FriendsController],
  providers: [FriendsService],
  exports: [FriendsService],
})
export class FriendsModule implements OnModuleInit {
  onModuleInit() {
    validateDatabaseConfig();
    console.log("[friends] Module initialized successfully");
  }
}
