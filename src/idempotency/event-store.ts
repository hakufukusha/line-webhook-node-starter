export interface EventStore {
  has(eventId: string): Promise<boolean>;
  markProcessed(eventId: string): Promise<void>;
}

/**
 * Local/demo implementation only.
 * A restart or multiple app instances can cause duplicate processing.
 * Replace with a durable store in production.
 */
export class MemoryEventStore implements EventStore {
  private readonly processed = new Map<string, number>();

  constructor(
    private readonly ttlMs: number,
    private readonly now: () => number = Date.now,
  ) {}

  async has(eventId: string): Promise<boolean> {
    this.cleanup();
    const expiresAt = this.processed.get(eventId);
    return expiresAt !== undefined && expiresAt > this.now();
  }

  async markProcessed(eventId: string): Promise<void> {
    this.cleanup();
    this.processed.set(eventId, this.now() + this.ttlMs);
  }

  private cleanup(): void {
    const now = this.now();
    for (const [eventId, expiresAt] of this.processed.entries()) {
      if (expiresAt <= now) this.processed.delete(eventId);
    }
  }
}
