// backend/gateway/src/config/main.ts

import http from "http";
import { routes } from "./app.module";
import { matchService, services } from "./services/registry";
import { proxyRequest, proxyWebSocket } from "../routes/proxy.route";
import { sendMonitorEvent } from "./services/monitor.client";

const env = process.env;

/* Obtener el puerto del entorno o usar 3000 por defecto */
const port = Number(env.PORT ?? 3000);

/* Crear el servidor HTTP */
const server = http.createServer((req, res) => {
  /* Procesar la URL */
  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
  const pathname = url.pathname;
  const method = req.method ?? "GET";

  /* Proxy a microservicios si coincide con un prefijo /api/<service> */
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
    return;
  }

  /* Buscar la ruta que coincide con el método y el path */
  const match = routes.find((r) => r.method === method && r.path === pathname);

  /* Si no se encuentra la ruta */
  if (!match) {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "not_found" }));
    return;
  }

  if (!pathname.startsWith("/api/monitor")) {
    void sendMonitorEvent({
      type: "info",
      source: "gateway",
      message: "Route request",
      payload: { method, path: pathname },
    });
  }

  /* Si la ruta existe, ejecutamos su handler */
  match.handler(req as Request, res as Response);
});

/* ========================
   Escuchar upgrade para WebSockets
   ======================== */
server.on("upgrade", (req, socket, head) => {
  const wsServices = services.reduce<Record<string, string>>((acc, service) => {
    acc[service.basePath] = service.target;
    return acc;
  }, {});

  proxyWebSocket(req, socket, head, wsServices);
});

/* Iniciar el servidor en el puerto especificado */
server.listen(port, () => {
  console.log(`[gateway] listening on :${port}`);
});
