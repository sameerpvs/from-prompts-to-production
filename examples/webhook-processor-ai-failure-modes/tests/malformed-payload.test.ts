import { describe, expect, it } from "vitest";
import { processWebhookAiGenerated } from "../src/webhookProcessor.ai-generated";
import { processWebhookBefore } from "../src/webhookProcessor.before";
import { processWebhookFixed } from "../src/webhookProcessor.fixed";
import type { WebhookPayload } from "../src/types";
import { createDeps } from "./testHarness";

const malformedPayload: WebhookPayload = {
  type: "subscription.created",
  tenantId: "tenant_a",
  customerId: "customer_456",
  amountCents: 4200,
};

describe("malformed payload handling", () => {
  it.each([
    ["before", processWebhookBefore],
    ["fixed", processWebhookFixed],
  ])("%s rejects malformed payloads without downstream calls", async (_, processor) => {
    const deps = createDeps();

    const result = await processor(malformedPayload, deps);

    expect(result.status).toBe("invalid");
    expect(deps.downstream.calls).toHaveLength(0);
    expect(deps.metrics.count("webhook.invalid")).toBe(1);
  });

  it("ai-generated version invents missing fields and processes malformed payloads", async () => {
    const deps = createDeps();

    const result = await processWebhookAiGenerated(malformedPayload, deps);

    expect(result.status).toBe("processed");
    expect(deps.downstream.calls).toHaveLength(1);
    expect(deps.metrics.count("webhook.invalid")).toBe(0);
  });
});

