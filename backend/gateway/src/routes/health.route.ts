// backend/gateway/src/routes/health.route.ts

import { Request, Response } from "express";
import { buildHealthPayload } from "../config/services/health.config";

/*Manejador de la ruta de salud del sistema*/
export function handleHealth(req: Request, res: Response) {
  const payload = buildHealthPayload();
  res.status(200).json(payload); // Express se encarga de headers y stringify
}
