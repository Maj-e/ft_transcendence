// backend/gateway/src/routes/health.route.ts

import { Request, Response } from "express";
import { buildHealthPayload } from "../config/services/health.config";

/*System health route handler*/
export function handleHealth(req: Request, res: Response) {
  const payload = buildHealthPayload();
  res.status(200).json(payload); // Express handles headers and stringify
}
