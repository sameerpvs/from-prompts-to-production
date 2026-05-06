export type MetricRecord = {
  name: string;
  labels: Record<string, string>;
};

export class MetricsCollector {
  readonly records: MetricRecord[] = [];

  increment(name: string, labels: Record<string, string> = {}): void {
    this.records.push({ name, labels });
  }

  count(name: string): number {
    return this.records.filter((record) => record.name === name).length;
  }
}

