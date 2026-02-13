import { Module, NestModule, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './controllers/health.controller';
import { RegistryService } from './services/registry.service';
import { MonitorService } from './services/monitor.service';
import { createProxyMiddleware } from './middleware/proxy.middleware';
import { join } from 'path';

// Create service instances at module load time
const registryService = new RegistryService();
const monitorService = new MonitorService();

@Module({
  imports: [
    ConfigModule.forRoot({
      // Load .env from project root (ft_transcendence/.env)
      envFilePath: join(__dirname, '..', '..', '..', '..', '.env'),
      isGlobal: true,
    }),
  ],
  controllers: [HealthController],
  providers: [
    { provide: RegistryService, useValue: registryService },
    { provide: MonitorService, useValue: monitorService },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Create proxy middleware with services
    const middleware = createProxyMiddleware(registryService, monitorService);

    // Apply proxy middleware to all /api/* routes except /api/health
    consumer
      .apply(middleware)
      .exclude({ path: '/api/health', method: RequestMethod.GET })
      .forRoutes({ path: '/api/*', method: RequestMethod.ALL });
  }
}
