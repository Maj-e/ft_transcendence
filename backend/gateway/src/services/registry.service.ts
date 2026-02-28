import { Injectable } from '@nestjs/common';

export interface ServiceConfig {
  key: string;
  basePath: string;
  target: string;
}

@Injectable()
export class RegistryService {
  private readonly services: ServiceConfig[];

  constructor() {
    const env = process.env;

    this.services = [
      {
        key: 'users',
        basePath: '/api/users',
        target: env.USERS_SERVICE_URL ?? 'http://users:3000',
      },
      {
        key: 'auth',
        basePath: '/api/auth',
        target: env.AUTH_SERVICE_URL ?? 'http://auth:3000',
      },
      {
        key: 'game_chat',
        basePath: '/api/game_chat',
        target: env.GAME_CHAT_SERVICE_URL ?? 'http://game_chat:3000',
      },
      {
        key: 'player',
        basePath: '/api/player',
        target: env.PLAYER_SERVICE_URL ?? 'http://player:3000',
      },
      {
        key: 'game',
        basePath: '/api/game',
        target: env.GAME_SERVICE_URL ?? 'http://game:3000',
      },
      {
        key: 'dashboard',
        basePath: '/api/dashboard',
        target: env.DASHBOARD_SERVICE_URL ?? 'http://dashboard:3000',
      },
      {
        key: 'notification',
        basePath: '/api/notification',
        target: env.NOTIFICATION_SERVICE_URL ?? 'http://notification:3000',
      },
      {
        key: 'monitor',
        basePath: '/api/monitor',
        target: env.MONITOR_SERVICE_URL ?? 'http://monitor:3000',
      },
      {
        key: 'friends',
        basePath: '/api/friends',
        target: env.FRIENDS_SERVICE_URL ?? 'http://friends:3000',
      },
      {
        key: 'chat',
        basePath: '/api/chat',
        target: env.CHAT_SERVICE_URL ?? 'http://chat:3000',
      },
    ];
  }

  /**
   * Get all registered services
   */
  getAllServices(): ServiceConfig[] {
    return this.services;
  }

  /**
   * Find a service that matches the given pathname
   */
  matchService(pathname: string): ServiceConfig | undefined {
    return this.services.find(
      (service) =>
        pathname === service.basePath || pathname.startsWith(`${service.basePath}/`),
    );
  }

  /**
   * Get services as a map for WebSocket proxy
   */
  getServicesMap(): Record<string, string> {
    return this.services.reduce<Record<string, string>>((acc, service) => {
      acc[service.basePath] = service.target;
      return acc;
    }, {});
  }
}
