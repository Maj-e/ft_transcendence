<<<<<<< HEAD
=======
// backend/gateway/src/config/app.module.ts

>>>>>>> feature/gateway-service
import { handleHealth } from "../routes/health.route";

export type Route =
{
  method: string; // El verbo HTTP (GET, POST, etc.)
  path: string;   // La ruta a la que responde (por ejemplo "/health")
  handler: (req: Request, res: Response) => void; // Función que se ejecuta cuando alguien accede a la ruta
};

/*Crear la lista de rutas*/
export const routes: Route[] = [
  { method: "GET", path: "/api/health", handler: handleHealth },
];
