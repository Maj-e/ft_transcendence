import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
  });

  // Enable CORS for frontend
  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? 'https://localhost:8443',
    credentials: true,
  });

  const port = Number(process.env.GATEWAY_PORT) || Number(process.env.PORT) || 3000;
  await app.listen(port);

  console.log(`[gateway] NestJS listening on :${port}`);
  console.log(`[gateway] Monitor URL: ${process.env.MONITOR_SERVICE_URL ?? 'http://monitor:3000 (default)'}`);
  console.log(`[gateway] Prueba URL: ${process.env.PRUEBA_SERVICE_URL ?? 'http://prueba:3000 (default)'}`);
}

void bootstrap();
