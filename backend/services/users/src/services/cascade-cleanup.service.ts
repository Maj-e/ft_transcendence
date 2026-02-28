// backend/services/users/src/services/cascade-cleanup.service.ts
//
// Servicio encargado de limpiar datos del usuario en otros microservicios
// cuando se elimina una cuenta. Hace llamadas HTTP inter-servicio
// autenticadas con x-service-secret.
//
// W5: Incluye retry con exponential backoff y dead-letter logging.

import { Injectable, Logger } from "@nestjs/common";

interface CleanupTarget {
  name: string;
  url: string;
}

/** Maximum number of retry attempts per service call. */
const MAX_RETRIES = Number(process.env.CASCADE_MAX_RETRIES) || 3;
/** Base delay in ms for exponential backoff (doubled each retry). */
const BASE_DELAY_MS = Number(process.env.CASCADE_BASE_DELAY_MS) || 500;

@Injectable()
export class CascadeCleanupService {
  private readonly logger = new Logger(CascadeCleanupService.name);
  private readonly secret: string;
  private readonly targets: CleanupTarget[];

  constructor() {
    const env = process.env;
    this.secret = env.INTERNAL_SERVICE_SECRET ?? "";

    const playerUrl = env.PLAYER_SERVICE_URL ?? "http://player:3000";
    const friendsUrl = env.FRIENDS_SERVICE_URL ?? "http://friends:3000";

    this.targets = [
      { name: "player", url: playerUrl },
      { name: "friends", url: friendsUrl },
    ];
  }

  /**
   * Limpia todos los datos relacionados con un usuario en servicios externos.
   * Se ejecuta ANTES de eliminar la cuenta en accounts_db.
   * Incluye retry con exponential backoff. Los fallos definitivos se logean
   * como dead-letter para revisión manual / reconciliación posterior.
   */
  async onUserDeleted(userId: string): Promise<void> {
    const results = await Promise.allSettled([
      this.deleteWithRetry("player", `/by-user/${userId}`, userId),
      this.deleteWithRetry("friends", `/user/${userId}/all`, userId),
    ]);

    for (let i = 0; i < results.length; i++) {
      const result = results[i];
      const target = this.targets[i];
      if (result.status === "rejected") {
        // Dead-letter: log failure for manual reconciliation
        this.logger.error(
          `[cascade][DEAD-LETTER] PERMANENTLY failed to clean ${target.name} data for user ${userId} ` +
          `after ${MAX_RETRIES} retries: ${result.reason}. ` +
          `Manual cleanup required: DELETE ${target.url}${i === 0 ? `/by-user/${userId}` : `/user/${userId}/all`}`,
        );
      } else {
        this.logger.log(
          `[cascade] Cleaned ${target.name} data for user ${userId}: ${JSON.stringify(result.value)}`,
        );
      }
    }
  }

  /**
   * Executes a DELETE with retry + exponential backoff.
   * Retries on network errors and 5xx responses. Does NOT retry 4xx (client errors).
   */
  private async deleteWithRetry(
    serviceName: string,
    path: string,
    userId: string,
  ): Promise<unknown> {
    const target = this.targets.find((t) => t.name === serviceName)!;
    const url = `${target.url}${path}`;
    let lastError: Error | undefined;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const result = await this.makeServiceCall(url, "DELETE");
        if (attempt > 0) {
          this.logger.log(
            `[cascade] ${serviceName} cleanup succeeded on attempt ${attempt + 1} for user ${userId}`,
          );
        }
        return result;
      } catch (error: any) {
        lastError = error;

        // Don't retry 4xx errors (except 408 Request Timeout and 429 Too Many Requests)
        const status = error?.httpStatus;
        if (status && status >= 400 && status < 500 && status !== 408 && status !== 429) {
          this.logger.warn(
            `[cascade] ${serviceName} returned ${status} for user ${userId} — not retryable`,
          );
          throw error;
        }

        if (attempt < MAX_RETRIES) {
          const delay = BASE_DELAY_MS * Math.pow(2, attempt);
          this.logger.warn(
            `[cascade] ${serviceName} cleanup attempt ${attempt + 1}/${MAX_RETRIES + 1} failed ` +
            `for user ${userId}: ${error.message}. Retrying in ${delay}ms...`,
          );
          await this.sleep(delay);
        }
      }
    }

    throw lastError ?? new Error(`${serviceName} cleanup failed after ${MAX_RETRIES} retries`);
  }

  private async makeServiceCall(
    url: string,
    method: string,
  ): Promise<unknown> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };

      if (this.secret) {
        headers["x-service-secret"] = this.secret;
      }

      const response = await fetch(url, {
        method,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        const body = await response.text().catch(() => "");
        const err: any = new Error(`HTTP ${response.status}: ${body}`);
        err.httpStatus = response.status;
        throw err;
      }

      return response.json().catch(() => ({}));
    } catch (error: any) {
      clearTimeout(timeout);
      throw error;
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
