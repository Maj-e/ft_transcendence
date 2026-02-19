// backend/services/users/src/users.module.ts
//
// ACCOUNTS MODULE — Root module del servicio Accounts.

import { Module, OnModuleInit } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { databaseConfig, validateDatabaseConfig } from "./config/database.config";
import { UserAccountEntity } from "./entities/user-account.entity";
import { AccountsController } from "./users.controller";
import { AccountsService } from "./users.service";

@Module({
  imports: [
    TypeOrmModule.forRoot(databaseConfig),
    TypeOrmModule.forFeature([UserAccountEntity]),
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
