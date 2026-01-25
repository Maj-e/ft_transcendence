import { handleHealth } from "../routes/health.route";

export type Route = {
	method: string;
	path: string;
	handler: (req: Request, res: Response) => void;
};

export const routes: Route[] = [
	{ method: "GET", path: "/health", handler: handleHealth },
];
