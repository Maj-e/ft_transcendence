// backend/services/users/src/config/database.config.ts

import { TypeOrmModuleOptions } from "@nestjs/typeorm";
import { UserEntity } from "../entities/user.entity";

const env = process.env;

export const databaseConfig: TypeOrmModuleOptions = {
  type: "postgres",
  host: env.DB_HOST ?? "users-db",
  port: Number(env.DB_PORT ?? 5432),
  username: env.DB_USER ?? "users",
  password: env.DB_PASSWORD ?? "users_secret",
  database: env.DB_NAME ?? "users_db",
  entities: [UserEntity],
  synchronize: env.DB_SYNC === "true",       // Solo en dev — en prod usar migraciones
  logging: env.DB_LOGGING === "true",
  retryAttempts: 10,
  retryDelay: 3000,
};

export function validateDatabaseConfig(): void {
  const required = ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME"];
  const missing = required.filter((key) => !env[key]);
  if (missing.length > 0) {
    console.warn(
      `[users] Missing DB env vars (using defaults): ${missing.join(", ")}`,
    );
  }
}
