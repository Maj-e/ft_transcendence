import { Controller, Get } from '@nestjs/common';

// Controlador para manejar solicitudes HTTP relacionadas con "prueba"
// Define una ruta base 'prueba' para este controlador
// y un endpoint 'health' que responde con el estado del servicio

@Controller('prueba')
export class PruebaController {
  @Get('health')
  health() {
    return { status: 'prueba ok' };
  }
}
