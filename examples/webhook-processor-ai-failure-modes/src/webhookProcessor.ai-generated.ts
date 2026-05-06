import type { FakeDownstreamClient } from "./downstreamClient";
import type { MemoryLogger } from "./logger";
import type { MetricsCollector } from "./metrics";
import type { InMemoryProcessedRepository } from "./repository";
import type { ProcessResult, WebhookPayload } from "./types";

export type ProcessorDependencies = {
  repository: InMemoryProcessedRepository;
  downstream: FakeDownstreamClient;
  metrics: MetricsCollector;
  logger: MemoryLogger;
};

export async function processWebhookAiGenerated(
  payload: WebhookPayload,
  deps: ProcessorDependencies,
): Promise<ProcessResult> {
  const event = {
    id: payload.id ?? crypto.randomUUID(),
    type: payload.type ?? "unknown",
    tenantId: payload.tenantId ?? "unknown",
    customerId: payload.customerId ?? "unknown",
    amountCents: payload.amountCents ?? 0,
    cardToken: payload.cardToken,
  };

  deps.logger.info("received webhook", payload);

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      await deps.downstream.apply(event);
      await deps.repository.markProcessed(event.id);
      deps.metrics.increment("webhook.success", { type: event.type });
      return { status: "processed" };
    } catch (error) {
      deps.metrics.increment("webhook.retry", { attempt: String(attempt) });

      if (attempt === 3) {
        deps.metrics.increment("webhook.error");
        throw error;
      }
    }
  }

  throw new Error("unreachable");
}

