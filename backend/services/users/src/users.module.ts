// backend/services/users/src/users.module.ts
//
// ACCOUNTS MODULE — Root module del servicio Accounts.

import { Module, OnModuleInit } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ThrottlerModule } from "@nestjs/throttler";
import { databaseConfig, validateDatabaseConfig } from "./config/database.config";
import { UserAccountEntity } from "./entities/user-account.entity";
import { AccountsController } from "./users.controller";
import { AccountsService } from "./users.service";

@Module({
  imports: [
    TypeOrmModule.forRoot(databaseConfig),
    TypeOrmModule.forFeature([UserAccountEntity]),
    ThrottlerModule.forRoot([
      {
        name: "auth",
        ttl: 60_000,   // 1 minute window
        limit: 5,       // 5 attempts per minute on auth endpoints
      },
      {
        name: "default",
        ttl: 60_000,
        limit: 60,       // 60 requests/min for general endpoints
      },
    ]),
  ],
  controllers: [AccountsController],
  providers: [AccountsService],
  exports: [AccountsService],
})
export class AccountsModule implements OnModuleInit {
  onModuleInit() {
    validateDatabaseConfig();
    console.log("[accounts] Module initialized successfully");
  }
}
