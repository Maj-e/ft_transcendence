// backend/services/player/src/main.ts

import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { PlayerModule } from "./player.module";

async function bootstrap() {
  const app = await NestFactory.create(PlayerModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  console.log(`[player] listening on :${port}`);
}

bootstrap();
