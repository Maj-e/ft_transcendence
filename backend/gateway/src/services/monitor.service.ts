import { Injectable } from '@nestjs/common';

export interface MonitorEventInput {
  type: string;
  source?: string;
  message: string;
  payload?: unknown;
}

@Injectable()
export class MonitorService {
  private readonly monitorBaseUrl: string;

  constructor() {
    const env = process.env;
    this.monitorBaseUrl = env.MONITOR_SERVICE_URL ?? 'http://monitor:3000';
  }

  /**
   * Build full monitor URL from path
   */
  private buildMonitorUrl(path: string): string {
    return new URL(path, this.monitorBaseUrl).toString();
  }

  /**
   * Send an event to the monitor service
   * Silently fails to avoid blocking requests
   */
  async sendEvent(input: MonitorEventInput): Promise<void> {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 1500);

      await fetch(this.buildMonitorUrl('/events'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
        signal: controller.signal,
      });

      clearTimeout(timeout);
    } catch {
      // Ignore monitor errors to avoid blocking requests
    }
  }
}
