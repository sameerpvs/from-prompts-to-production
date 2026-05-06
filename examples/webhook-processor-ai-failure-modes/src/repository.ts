export class InMemoryProcessedRepository {
  private readonly processed = new Set<string>();

  constructor(initialProcessed: string[] = []) {
    for (const eventId of initialProcessed) {
      this.processed.add(eventId);
    }
  }

  async hasProcessed(eventId: string): Promise<boolean> {
    return this.processed.has(eventId);
  }

  async markProcessed(eventId: string): Promise<void> {
    this.processed.add(eventId);
  }
}

