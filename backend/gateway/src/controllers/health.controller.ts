import { Controller, Get } from '@nestjs/common';

interface HealthResponse {
  status: string;
  service: string;
  timestamp: number;
}

@Controller('api')
export class HealthController {
  @Get('health')
  getHealth(): HealthResponse {
    return {
      status: 'ok',
      service: 'gateway',
      timestamp: Date.now(),
    };
  }
}
