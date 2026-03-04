import { Injectable, Logger } from '@nestjs/common';
import { CoalitionInfo, normalizeCoalitionName, resolveCoalitionColor } from '../shared/coalitions';

@Injectable()
export class CoalitionService {
  private readonly logger = new Logger(CoalitionService.name);
  private readonly accountsServiceUrl =
    process.env.ACCOUNTS_SERVICE_URL ?? 'http://users:3000';
  private readonly playerServiceUrl =
    process.env.PLAYER_SERVICE_URL ?? 'http://player:3000';
  private readonly serviceSecret =
    process.env.INTERNAL_SERVICE_SECRET ?? '';

  /**
   * Fetches a character from the player service and validates it belongs to
   * the given userId. Returns null if not found or ownership mismatch.
   */
  async fetchCharacterForUser(characterId: string, userId: string): Promise<any | null> {
    const url = `${this.playerServiceUrl}/characters/${characterId}`;
    const headers: Record<string, string> = {};
    if (this.serviceSecret) {
      headers['x-service-secret'] = this.serviceSecret;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(url, { headers, signal: controller.signal });
      clearTimeout(timeout);

      if (!response.ok) {
        this.logger.warn(
          `Player service responded ${response.status} for character ${characterId}`,
        );
        return null;
      }

      const character = await response.json();
      if (character.userId !== userId) {
        this.logger.warn(
          `Character ${characterId} does not belong to user ${userId}`,
        );
        return null;
      }

      return character;
    } catch (error: any) {
      clearTimeout(timeout);
      this.logger.warn(
        `Unable to fetch character ${characterId} for user ${userId}: ${error?.message ?? error}`,
      );
      return null;
    }
  }

  async resolveUserCoalition(userId: string): Promise<CoalitionInfo | null> {
    const url = `${this.accountsServiceUrl}/${userId}`;
    const headers: Record<string, string> = {};
    if (this.serviceSecret) {
      headers['x-service-secret'] = this.serviceSecret;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(url, { headers, signal: controller.signal });
      clearTimeout(timeout);

      if (!response.ok) {
        this.logger.warn(
          `Accounts service responded ${response.status} for user ${userId}`,
        );
        return null;
      }

      const account = await response.json();
      const coalition = normalizeCoalitionName(account?.profileData?.coalition ?? null);
      const coalitionColor = resolveCoalitionColor(coalition);
      return { coalition, coalitionColor };
    } catch (error: any) {
      clearTimeout(timeout);
      this.logger.warn(
        `Unable to fetch coalition for user ${userId}: ${error?.message ?? error}`,
      );
      return null;
    }
  }
}
