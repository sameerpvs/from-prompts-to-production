import type { FakeDownstreamClient } from "./downstreamClient";
import type { MemoryLogger } from "./logger";
import type { MetricsCollector } from "./metrics";
import type { InMemoryProcessedRepository } from "./repository";
import { DownstreamError, type ProcessResult, type WebhookPayload } from "./types";
import { sanitizeForLog, validatePayload } from "./validation";

export type ProcessorDependencies = {
  repository: InMemoryProcessedRepository;
  downstream: FakeDownstreamClient;
  metrics: MetricsCollector;
  logger: MemoryLogger;
};

export async function processWebhookFixed(
  payload: WebhookPayload,
  deps: ProcessorDependencies,
): Promise<ProcessResult> {
  let event;
  try {
    event = validatePayload(payload);
  } catch (error) {
    deps.metrics.increment("webhook.invalid", { reason: "validation" });
    deps.logger.info("webhook rejected", { reason: (error as Error).message });
    return { status: "invalid", reason: (error as Error).message };
  }

  if (await deps.repository.hasProcessed(event.id)) {
    deps.metrics.increment("webhook.duplicate_ignored", { type: event.type });
    deps.logger.info("duplicate webhook ignored", sanitizeForLog(event));
    return { status: "duplicate" };
  }

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      await deps.downstream.apply(event, { idempotencyKey: event.id });
      await deps.repository.markProcessed(event.id);
      deps.metrics.increment("webhook.processed", { type: event.type });
      deps.logger.info("webhook processed", sanitizeForLog(event));
      return { status: "processed" };
    } catch (error) {
      if (!(error instanceof DownstreamError)) {
        deps.metrics.increment("webhook.failed", { retryable: "false" });
        throw error;
      }

      if (error.kind === "non_retryable") {
        deps.metrics.increment("webhook.failed", { retryable: "false" });
        throw error;
      }

      if (attempt === 3) {
        deps.metrics.increment("webhook.failed", { retryable: "true" });
        throw error;
      }

      deps.metrics.increment("webhook.retry", { attempt: String(attempt) });
    }
  }

  throw new Error("unreachable");
}

