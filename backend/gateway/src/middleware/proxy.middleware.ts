import { Request, Response, NextFunction } from 'express';
import { createProxyMiddleware as createHttpProxyMiddleware, Options, RequestHandler } from 'http-proxy-middleware';
import { RegistryService } from '../services/registry.service';
import { MonitorService } from '../services/monitor.service';

/**
 * Factory function that creates a proxy middleware class with injected services.
 * Returns a class that NestJS can use as middleware.
 */
export function createProxyMiddleware(
  registryService: RegistryService,
  monitorService: MonitorService,
) {
  console.log('[ProxyMiddleware] Creating with services:', {
    hasRegistryService: !!registryService,
    hasMonitorService: !!monitorService,
  });

  // Return a class that NestJS can instantiate
  return class ProxyMiddlewareClass {
    use(req: Request, res: Response, next: NextFunction) {
      const pathname = req.path;
      const method = req.method;

      // Try to match a service
      const service = registryService.matchService(pathname);

      if (!service) {
        // No service matched, let NestJS handle it (404)
        return next();
      }

      // Log to monitor (except monitor requests to avoid loops)
      if (!pathname.startsWith('/api/monitor')) {
        void monitorService.sendEvent({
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
          proxyReq: (proxyReq, reqProxy) => {
            console.log('[gateway] proxying:', {
              method: reqProxy.method,
              path: (reqProxy as Request).path,
              target: service.target,
            });
          },
          error: (err, reqProxy, resProxy) => {
            console.error('[gateway] proxy error:', err.message);
            if (resProxy && typeof (resProxy as Response).status === 'function' && !(resProxy as Response).headersSent) {
              (resProxy as Response).status(502).json({
                status: 'bad_gateway',
                error: 'Service unavailable',
              });
            }
          },
        },
      };

      // Create and execute the proxy
      const proxy: RequestHandler = createHttpProxyMiddleware(proxyOptions);
      proxy(req, res, next);
    }
  };
}
