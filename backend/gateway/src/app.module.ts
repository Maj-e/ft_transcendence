import { Module, NestModule, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './controllers/health.controller';
import { RegistryService } from './services/registry.service';
import { MonitorService } from './services/monitor.service';
import { createProxyMiddleware, Options } from 'http-proxy-middleware';
import { Request, Response, NextFunction } from 'express';
import { join } from 'path';

// Create singleton instances at module level so they are available in configure()
const registry = new RegistryService();
const monitor = new MonitorService();

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: join(__dirname, '..', '..', '..', '..', '.env'),
      isGlobal: true,
    }),
  ],
  controllers: [HealthController],
  providers: [
    { provide: RegistryService, useValue: registry },
    { provide: MonitorService, useValue: monitor },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply((req: Request, res: Response, next: NextFunction) => {
        const pathname = req.path;
        const method = req.method;

        const service = registry.matchService(pathname);
        if (!service) {
          return next();
        }

        // Log to monitor (skip monitor itself to avoid loops)
        if (!pathname.startsWith('/api/monitor')) {
          void monitor.sendEvent({
            type: 'audit',
            source: 'gateway',
            message: 'Proxy request',
            payload: { method, path: pathname, service: service.key },
          });
        }

        const proxy = createProxyMiddleware({
          target: service.target,
          changeOrigin: true,
          timeout: 30000,
          proxyTimeout: 30000,
          pathRewrite: (path: string) => {
            if (path.startsWith(service.basePath)) {
              const suffix = path.slice(service.basePath.length);
              return suffix === '' ? '/' : suffix;
            }
            return path;
          },
          on: {
            proxyReq: (proxyReq: any, reqProxy: any) => {
              console.log('[gateway] proxying:', {
                method: reqProxy.method,
                path: reqProxy.path,
                target: service.target,
              });
              // Inject inter-service auth header so ServiceAuthGuard endpoints work
              const serviceSecret = process.env.INTERNAL_SERVICE_SECRET;
              if (serviceSecret) {
                proxyReq.setHeader('x-service-secret', serviceSecret);
              }
              // Fix body forwarding: NestJS already parsed the body,
              // so we need to re-serialize it for the proxy
              if (reqProxy.body && Object.keys(reqProxy.body).length > 0) {
                const bodyData = JSON.stringify(reqProxy.body);
                proxyReq.setHeader('Content-Type', 'application/json');
                proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData));
                proxyReq.write(bodyData);
              }
            },
            error: (err: any, _reqProxy: any, resProxy: any) => {
              console.error('[gateway] proxy error:', err.message);
              if (resProxy && typeof resProxy.status === 'function' && !resProxy.headersSent) {
                resProxy.status(502).json({ status: 'bad_gateway', error: 'Service unavailable' });
              }
            },
          },
        } as Options);

        proxy(req, res, next);
      })
      .exclude({ path: '/api/health', method: RequestMethod.GET })
      .forRoutes({ path: '/api/*', method: RequestMethod.ALL });
  }
}
