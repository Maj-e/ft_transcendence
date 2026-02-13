import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { createProxyMiddleware, Options, RequestHandler } from 'http-proxy-middleware';
import { RegistryService } from '../services/registry.service';
import { MonitorService } from '../services/monitor.service';

@Injectable()
export class ProxyMiddleware implements NestMiddleware {
  constructor(
    private readonly registryService: RegistryService,
    private readonly monitorService: MonitorService,
  ) {}

  use(req: Request, res: Response, next: NextFunction) {
    const pathname = req.path;
    const method = req.method;

    // Try to match a service
    const service = this.registryService.matchService(pathname);

    if (!service) {
      // No service matched, let NestJS handle it (404)
      return next();
    }

    // Log to monitor (except monitor requests to avoid loops)
    if (!pathname.startsWith('/api/monitor')) {
      void this.monitorService.sendEvent({
        type: 'audit',
        source: 'gateway',
        message: 'Proxy request',
        payload: {
          method,
          path: pathname,
          service: service.key,
        },
      });
    }

    // Create proxy options
    const proxyOptions: Options = {
      target: service.target,
      changeOrigin: true,
      pathRewrite: (path) => {
        // Remove the basePath prefix
        if (path.startsWith(service.basePath)) {
          const suffix = path.slice(service.basePath.length);
          return suffix === '' ? '/' : suffix;
        }
        return path;
      },
      // WebSocket support
      ws: true,
      // Log proxy events
      on: {
        proxyReq: (proxyReq, req) => {
          console.log('[gateway] proxying:', {
            method: req.method,
            path: (req as Request).path,
            target: service.target,
          });
        },
        error: (err, req, res) => {
          console.error('[gateway] proxy error:', err.message);
          if (res && typeof (res as Response).status === 'function' && !(res as Response).headersSent) {
            (res as Response).status(502).json({
              status: 'bad_gateway',
              error: 'Service unavailable',
            });
          }
        },
      },
    };

    // Create and execute the proxy
    const proxy: RequestHandler = createProxyMiddleware(proxyOptions);
    proxy(req, res, next);
  }
}
