// backend/services/friends/src/main.ts
//
// FRIENDS SERVICE — Bootstrap.

import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { FriendsModule } from "./friends.module";

async function bootstrap() {
  const app = await NestFactory.create(FriendsModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  console.log(`[friends] listening on :${port}`);
}

bootstrap();
