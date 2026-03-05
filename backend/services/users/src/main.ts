// backend/services/users/src/main.ts
//
// ACCOUNTS SERVICE — Bootstrap.

import "reflect-metadata";
import { NestFactory, Reflector } from "@nestjs/core";
import { ClassSerializerInterceptor, Logger, ValidationPipe } from "@nestjs/common";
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

  // Serialización automática: respeta @Exclude() en entities/DTOs
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  new Logger('Accounts').log(`Listening on :${port}`);
}

bootstrap();
