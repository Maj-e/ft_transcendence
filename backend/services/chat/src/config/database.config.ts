// backend/services/chat/src/config/database.config.ts

import { TypeOrmModuleOptions } from "@nestjs/typeorm";
import { Logger } from "@nestjs/common";
import { MessageEntity } from "../entities/message.entity";
import { ConversationEntity } from "../entities/conversation.entity";

const env = process.env;

export const databaseConfig: TypeOrmModuleOptions = {
  type: "postgres",
  host: env.DB_HOST ?? "postgres-chat",
  port: Number(env.DB_PORT ?? 5432),
  username: env.DB_USER ?? "chat",
  password: env.DB_PASSWORD ?? "chat_secret",
  database: env.DB_NAME ?? "chat_db",
  entities: [MessageEntity, ConversationEntity],
  synchronize: env.DB_SYNC === "true",
  migrationsRun: env.DB_MIGRATIONS_RUN === "true",
  logging: env.DB_LOGGING === "true",
  retryAttempts: 10,
  retryDelay: 3000,
};

export function validateDatabaseConfig(): void {
  const required = ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME"];
  const missing = required.filter((key) => !env[key]);
  if (missing.length > 0) {
    Logger.warn(
      `Missing DB env vars (using defaults): ${missing.join(", ")}`,
      "ChatDB",
    );
  }
}
