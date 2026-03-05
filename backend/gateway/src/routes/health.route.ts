// backend/gateway/src/routes/health.route.ts

import type { IncomingMessage, ServerResponse } from "http";
import { buildHealthPayload } from "../config/services/health.config";

/*System health route handler*/
export function handleHealth(req: IncomingMessage, res: ServerResponse) {
  const payload = buildHealthPayload();
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify(payload));
}
