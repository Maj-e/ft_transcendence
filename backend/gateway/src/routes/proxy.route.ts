// backend/gateway/src/routes/proxy.route.ts

import http from "http"; // para realizar solicitudes HTTP
import https from "https"; // para realizar solicitudes HTTPS
import type { IncomingMessage, ServerResponse } from "http"; // tipos de Node.js
import type { Socket } from "net";


/*La lógica de concatenar basePath y pathname está bien.

Estás limpiando bien las barras / para evitar duplicados, lo que es un buen detalle.

🔹 Pequeña mejora: Podrías usar URL.pathname y URL.search de manera más limpia usando new URL(path, baseUrl) directamente, pero tu implementación funciona perfectamente.*/

// Construir la URL de destino para la solicitud proxy
function buildTargetUrl(
  baseUrl: string,
  pathname: string,
  search: string,
  basePath: string
): URL {
  const target = new URL(baseUrl);

  let suffix: string;

  if (pathname.startsWith(basePath)) {
    const slice = pathname.slice(basePath.length);
    suffix = slice === "" ? "/" : slice;
  } else {
    suffix = pathname;
  }

  const cleanBasePath = target.pathname.replace(/\/$/, "");
  const cleanSuffix = suffix.startsWith("/") ? suffix : `/${suffix}`;

  target.pathname = `${cleanBasePath}${cleanSuffix}`;
  target.search = search;

  return target;
}

/*✅ Funciona para requests HTTP/HTTPS normales.

Estás pasando headers correctamente y sobreescribiendo host con target.host, que es la práctica correcta.

Manejo de errores correcto (502 Bad Gateway).

req.pipe(proxy) y proxyRes.pipe(res) está bien para streaming de datos.

🔹 Pequeño detalle: Algunos proxies pasan también X-Forwarded-For o X-Forwarded-Host para mantener info del cliente original. No es obligatorio, pero útil si tu backend lo necesita.*/

// Proxy HTTP normal
export function proxyRequest(
  req: IncomingMessage,
  res: ServerResponse,
  baseUrl: string,
  basePath: string
): void {
  const path = req.url ?? "/";
  const host = req.headers.host ?? "localhost";

  const base = "http://" + host;
  const incoming = new URL(path, base);
  const target = buildTargetUrl(baseUrl, incoming.pathname, incoming.search, basePath);

  const client: typeof http | typeof https = target.protocol === "https:" ? https : http;

  const proxy = client.request(
    {
      protocol: target.protocol,
      hostname: target.hostname,
      port: target.port,
      method: req.method,
      path: `${target.pathname}${target.search}`,
      headers: { ...req.headers, host: target.host },
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode ?? 502, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    }
  );

  proxy.on("error", () => {
    res.writeHead(502, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "bad_gateway" }));
  });

  req.pipe(proxy, { end: true });
}

/*✅ Muy buena implementación para WebSockets.

Estás verificando que req.url y req.headers.host existan antes de continuar.

Usas client.request(...).on("upgrade", ...) correctamente.

socket.write(...) con el status 101 está correcto.

🔹 Detalles a considerar:

Para websockets seguros (wss), tu cliente debería usar https y un tls.connect, pero si solo usas ws estándar, está bien.

Manejo de errores está hecho, pero podrías loguear errores en consola para debug.*/

// =====================
// Soporte WebSocket
// =====================
export function proxyWebSocket(
  req: IncomingMessage,
  socket: Socket,
  head: Buffer,
  services: { [key: string]: string }
): void {
  if (!req.url || !req.headers.host) {
    console.error("[gateway] ws upgrade: missing url/host");
    socket.destroy();
    return;
  }

  const incoming = new URL(req.url, `http://${req.headers.host}`);

  // Buscar el servicio destino según la URL
  const matchedService = Object.entries(services).find(([path]) =>
    incoming.pathname.startsWith(path)
  );

  if (!matchedService) {
    console.error("[gateway] ws upgrade: no service match", incoming.pathname);
    socket.destroy();
    return;
  }

  const [basePath, targetUrl] = matchedService;
  console.log("[gateway] ws upgrade", {
    incoming: incoming.pathname,
    target: targetUrl,
    basePath,
  });

  const target = buildTargetUrl(targetUrl, incoming.pathname, incoming.search, basePath);

  const client = target.protocol === "https:" ? https : http;

  const proxyReq = client.request(
    {
      protocol: target.protocol,
      hostname: target.hostname,
      port: target.port,
      method: "GET",
      path: target.pathname + target.search,
      headers: {
        ...req.headers,
        host: target.host,
        connection: "Upgrade",
        upgrade: "websocket",
      },
    }
  );

  proxyReq.on("upgrade", (_proxyRes, proxySocket, proxyHead) => {
    // Conectar sockets
    socket.write(
      "HTTP/1.1 101 Switching Protocols\r\n" +
      "Connection: Upgrade\r\n" +
      "Upgrade: websocket\r\n\r\n"
    );

    if (head && head.length > 0) {
      proxySocket.write(head);
    }

    if (proxyHead && proxyHead.length > 0) {
      socket.write(proxyHead);
    }

    proxySocket.pipe(socket);
    socket.pipe(proxySocket);
  });

  proxyReq.on("error", () => {
    console.error("[gateway] ws proxy error", targetUrl);
    socket.destroy();
  });

  socket.on("error", () => {
    proxyReq.destroy();
  });

  proxyReq.end();
}
