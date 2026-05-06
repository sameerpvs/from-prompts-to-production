import { DownstreamError, type ValidWebhookEvent } from "./types";

export type ApplyCall = {
  eventId: string;
  idempotencyKey?: string;
};

export type DownstreamClientOptions = {
  failTimes?: number;
  errorKind?: "retryable" | "non_retryable";
};

export class FakeDownstreamClient {
  readonly calls: ApplyCall[] = [];
  private attempts = 0;

  constructor(private readonly options: DownstreamClientOptions = {}) {}

  async apply(event: ValidWebhookEvent, options: { idempotencyKey?: string } = {}): Promise<void> {
    this.calls.push({ eventId: event.id, idempotencyKey: options.idempotencyKey });
    this.attempts += 1;

    if (this.attempts <= (this.options.failTimes ?? 0)) {
      throw new DownstreamError(this.options.errorKind ?? "retryable", "downstream failed");
    }
  }
}

