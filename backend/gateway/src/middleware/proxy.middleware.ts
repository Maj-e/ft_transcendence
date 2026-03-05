import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { createProxyMiddleware as createHttpProxyMiddleware, Options } from 'http-proxy-middleware';
import { RegistryService } from '../services/registry.service';
import { MonitorService } from '../services/monitor.service';

/**
 * Proxy middleware for routing requests to microservices
 */
@Injectable()
export class ProxyMiddleware implements NestMiddleware {
  private proxy: any = createHttpProxyMiddleware;

  constructor(
    private readonly registryService: RegistryService,
    private readonly monitorService: MonitorService,
  ) {}

  use(req: Request, res: Response, next: NextFunction) {
    const pathname = req.path;
    const method = req.method;

    console.log('[proxy] incoming request:', { method, path: pathname });

    // Try to match a service
    const service = this.registryService.matchService(pathname);

    if (!service) {
      console.log('[proxy] no service matched for path:', pathname);
      return next();
    }

    console.log('[proxy] matched service:', { key: service.key, target: service.target });

    // Log to monitor
    if (!pathname.startsWith('/api/monitor')) {
      void this.monitorService.sendEvent({
        type: 'audit',
        source: 'gateway',
        message: 'Proxy request',
        payload: { method, path: pathname, service: service.key },
      });
    }

    // Create proxy options
    const proxyOptions: Options = {
      target: service.target,
      changeOrigin: true,
      timeout: 30000,
      proxyTimeout: 30000,
      pathRewrite: (path) => {
        if (path.startsWith(service.basePath)) {
          const suffix = path.slice(service.basePath.length);
          return suffix === '' ? '/' : suffix;
        }
        return path;
      },
      ws: true,
      on: {
        error: (err: any) => {
          console.error('[gateway] proxy error:', err.message);
        },
      },
    };

    // Execute proxy
    const proxyHandler = createHttpProxyMiddleware(proxyOptions);
    return proxyHandler(req, res, next);
  }
}
