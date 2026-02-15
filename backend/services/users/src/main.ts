// backend/services/users/src/main.ts

import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { UsersModule } from "./users.module";

async function bootstrap() {
  const app = await NestFactory.create(UsersModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  console.log(`[users] listening on :${port}`);
}

bootstrap();
