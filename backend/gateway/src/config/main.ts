// backend/gateway/src/config/main.ts

import express, { Request, Response } from "express";
import { routes } from "./app.module";
import { matchService } from "./services/registry";
import { proxyRequest } from "../routes/proxy.route";
import { sendMonitorEvent } from "./services/monitor.client";

const env = process.env;
const port = Number(env.PORT ?? 3000);

const app = express();

// Middleware para parsear JSON si lo necesitas
app.use(express.json());

// Middleware para proxy a microservicios
app.use((req: Request, res: Response, next) => {
  const pathname = req.path;
  const method = req.method;
  const service = matchService(pathname);

  if (service) {
    if (!pathname.startsWith("/api/monitor")) {
      void sendMonitorEvent({
        type: "audit",
        source: "gateway",
        message: "Proxy request",
        payload: {
          method,
          path: pathname,
          service: service.key,
        },
      });
    }

    proxyRequest(req, res, service.target, service.basePath);
    return; // importante, no continuar con next()
  }

  next(); // continuar si no es un microservicio
});

// Rutas definidas en routes
routes.forEach((route) => {
  app[route.method.toLowerCase() as keyof typeof app](
    route.path,
    async (req: Request, res: Response) => {
      if (!route.path.startsWith("/api/monitor")) {
        void sendMonitorEvent({
          type: "info",
          source: "gateway",
          message: "Route request",
          payload: { method: req.method, path: req.path },
        });
      }

      await route.handler(req, res);
    },
  );
});

// Ruta fallback 404
app.use((req: Request, res: Response) => {
  res.status(404).json({ status: "not_found" });
});

// Iniciar servidor
app.listen(port, () => {
  console.log(`[gateway] listening on :${port}`);
});
