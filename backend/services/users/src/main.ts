// backend/services/users/src/main.ts
//
// ACCOUNTS SERVICE — Bootstrap.

import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { AccountsModule } from "./users.module";

async function bootstrap() {
  const app = await NestFactory.create(AccountsModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  console.log(`[accounts] listening on :${port}`);
}

bootstrap();
