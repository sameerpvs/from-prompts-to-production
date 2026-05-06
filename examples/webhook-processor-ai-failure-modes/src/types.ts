export type WebhookPayload = {
  id?: string;
  type?: string;
  tenantId?: string;
  customerId?: string;
  amountCents?: number;
  cardToken?: string;
};

export type ValidWebhookEvent = {
  id: string;
  type: string;
  tenantId: string;
  customerId: string;
  amountCents: number;
  cardToken?: string;
};

export type ProcessResult =
  | { status: "processed" }
  | { status: "duplicate" }
  | { status: "invalid"; reason: string };

export type DownstreamErrorKind = "retryable" | "non_retryable";

export class DownstreamError extends Error {
  constructor(
    public readonly kind: DownstreamErrorKind,
    message: string,
  ) {
    super(message);
    this.name = "DownstreamError";
  }
}

