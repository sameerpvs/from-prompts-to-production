export class MemoryLogger {
  readonly lines: string[] = [];

  info(message: string, fields: Record<string, unknown> = {}): void {
    this.lines.push(`${message} ${JSON.stringify(fields)}`);
  }

  error(message: string, fields: Record<string, unknown> = {}): void {
    this.lines.push(`${message} ${JSON.stringify(fields)}`);
  }

  contains(value: string): boolean {
    return this.lines.some((line) => line.includes(value));
  }
}

