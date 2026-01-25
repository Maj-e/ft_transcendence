import { Controller, Get } from '@nestjs/common';

@Controller('health')

export class HealthController
{
    @Get()
    getHealth()
    {
        return {
            status: 'back-services-health-src-ok',
            timestamp: new Date().toISOString(),
        };
    }
}