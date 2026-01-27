import { Module } from '@nestjs/common';
import { PruebaController } from './prueba.controller';
import { PruebaGateway } from './prueba.gateway';

// configurar el modulo significa que controladores y proveedores forman parte del modulo
// los controladores manejan las solicitudes entrantes y devuelven respuestas al cliente
// los proveedores son servicios que pueden ser inyectados en controladores u otros proveedores

@Module({
  controllers: [PruebaController],
  providers: [PruebaGateway],
})
export class PruebaModule {}
