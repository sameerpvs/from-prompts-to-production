import type { ValidWebhookEvent, WebhookPayload } from "./types";

export function validatePayload(payload: WebhookPayload): ValidWebhookEvent {
  if (!payload.id) {
    throw new Error("missing event id");
  }

  if (!payload.type) {
    throw new Error("missing event type");
  }

  if (!payload.tenantId) {
    throw new Error("missing tenant id");
  }

  if (!payload.customerId) {
    throw new Error("missing customer id");
  }

  if (typeof payload.amountCents !== "number") {
    throw new Error("missing amount");
  }

  return {
    id: payload.id,
    type: payload.type,
    tenantId: payload.tenantId,
    customerId: payload.customerId,
    amountCents: payload.amountCents,
    cardToken: payload.cardToken,
  };
}

export function sanitizeForLog(event: ValidWebhookEvent): Record<string, string | number> {
  return {
    id: event.id,
    type: event.type,
    tenantId: event.tenantId,
    customerId: event.customerId,
    amountCents: event.amountCents,
  };
}

