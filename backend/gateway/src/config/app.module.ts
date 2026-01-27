// backend/gateway/src/config/app.module.ts

import { handleHealth } from "../routes/health.route";

export type Route =
{
  method: string; // The HTTP verb (GET, POST, etc.)
  path: string;   // The path it responds to (e.g. "/health")
  handler: (req: Request, res: Response) => void; // Function executed when someone accesses the route
};

/*Create the route list*/
export const routes: Route[] = [
  { method: "GET", path: "/api/health", handler: handleHealth },
];
