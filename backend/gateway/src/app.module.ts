import { Module, NestModule, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { HealthController } from './controllers/health.controller';
import { RegistryService } from './services/registry.service';
import { MonitorService } from './services/monitor.service';
import { ProxyMiddleware } from './middleware/proxy.middleware';

@Module({
  controllers: [HealthController],
  providers: [RegistryService, MonitorService, ProxyMiddleware],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply proxy middleware to all /api/* routes except /api/health
    consumer
      .apply(ProxyMiddleware)
      .exclude({ path: '/api/health', method: RequestMethod.GET })
      .forRoutes({ path: '/api/*', method: RequestMethod.ALL });
  }
}
