import { FakeDownstreamClient, type DownstreamClientOptions } from "../src/downstreamClient";
import { MemoryLogger } from "../src/logger";
import { MetricsCollector } from "../src/metrics";
import { InMemoryProcessedRepository } from "../src/repository";
import type { ProcessResult, WebhookPayload } from "../src/types";

export type Processor = (
  payload: WebhookPayload,
  deps: ReturnType<typeof createDeps>,
) => Promise<ProcessResult>;

export function createDeps(options: DownstreamClientOptions & { processed?: string[] } = {}) {
  return {
    repository: new InMemoryProcessedRepository(options.processed),
    downstream: new FakeDownstreamClient(options),
    metrics: new MetricsCollector(),
    logger: new MemoryLogger(),
  };
}

export const validPayload: WebhookPayload = {
  id: "evt_123",
  type: "subscription.created",
  tenantId: "tenant_a",
  customerId: "customer_456",
  amountCents: 4200,
  cardToken: "tok_sensitive_abc",
};

