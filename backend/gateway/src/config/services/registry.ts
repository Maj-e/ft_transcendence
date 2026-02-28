// backend/gateway/src/config/services/registry.ts

export type ServiceConfig = {
	key: string;
	basePath: string;
	target: string;
};

const env = process.env;

export const services: ServiceConfig[] = [
	{
		key: "users",
		basePath: "/api/users",
		target: env.USERS_SERVICE_URL ?? "http://users:3000",
	},
	{
		key: "player",
		basePath: "/api/player",
		target: env.PLAYER_SERVICE_URL ?? "http://player:3000",
	},
	{
		key: "auth",
		basePath: "/api/auth",
		target: env.AUTH_SERVICE_URL ?? "http://auth:3000",
	},
	{
		key: "game_chat",
		basePath: "/api/game_chat",
		target: env.GAME_CHAT_SERVICE_URL ?? "http://game_chat:3000",
	},
	{
		key: "game",
		basePath: "/api/game",
		target: env.GAME_SERVICE_URL ?? "http://game:3000",
	},
	{
		key: "dashboard",
		basePath: "/api/dashboard",
		target: env.DASHBOARD_SERVICE_URL ?? "http://dashboard:3000",
	},
	{
		key: "notification",
		basePath: "/api/notification",
		target: env.NOTIFICATION_SERVICE_URL ?? "http://notification:3000",
	},
	{
		key: "monitor",
		basePath: "/api/monitor",
		target: env.MONITOR_SERVICE_URL ?? "http://monitor:3000",
	},
	{
		key: "prueba",
		basePath: "/api/prueba",
		target: env.PRUEBA_SERVICE_URL ?? "http://prueba:3000",
	},
	{
		key: "friends",
		basePath: "/api/friends",
		target: env.FRIENDS_SERVICE_URL ?? "http://friends:3000",
	},
        {
                key: "chat",
                basePath: "/api/chat",
                target: env.CHAT_SERVICE_URL ?? "http://chat:3000",
        },
		(service) =>
			pathname === service.basePath || pathname.startsWith(`${service.basePath}/`),
	);
}