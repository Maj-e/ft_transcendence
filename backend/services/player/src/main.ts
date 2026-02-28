// backend/services/player/src/main.ts

import "reflect-metadata";
import { NestFactory, Reflector } from "@nestjs/core";
import { ClassSerializerInterceptor, Logger, ValidationPipe } from "@nestjs/common";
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

  // Serialización automática: respeta @Exclude() en entities/DTOs
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  new Logger('Player').log(`Listening on :${port}`);
}

bootstrap();
