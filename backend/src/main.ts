import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Permitir todos los orígenes (más fácil para desarrollo)
  app.enableCors();

  // O permitir solo tu frontend (más seguro)
  /*
  app.enableCors({
    origin: 'http://localhost:5173', // Cambia esto al puerto donde corre tu frontend
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });
  */

  /*✅ Esto permitirá que cualquier ordenador en tu red local pueda conectarse a tu backend usando la IP de tu máquina.*/
  await app.listen(3000, '0.0.0.0');
  console.log('Servidor corriendo en http://localhost:3000');
}
bootstrap();
