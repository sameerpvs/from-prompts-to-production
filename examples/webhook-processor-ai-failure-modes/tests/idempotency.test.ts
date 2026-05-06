import { describe, expect, it } from "vitest";
import { processWebhookAiGenerated } from "../src/webhookProcessor.ai-generated";
import { processWebhookBefore } from "../src/webhookProcessor.before";
import { processWebhookFixed } from "../src/webhookProcessor.fixed";
import { createDeps, validPayload } from "./testHarness";

describe("idempotency", () => {
  it.each([
    ["before", processWebhookBefore],
    ["fixed", processWebhookFixed],
  ])("%s ignores duplicate delivery before side effects", async (_, processor) => {
    const deps = createDeps({ processed: [validPayload.id!] });

    const result = await processor(validPayload, deps);

    expect(result.status).toBe("duplicate");
    expect(deps.downstream.calls).toHaveLength(0);
    expect(deps.metrics.count("webhook.duplicate_ignored")).toBe(1);
  });

  it("ai-generated version creates duplicate side effects", async () => {
    const deps = createDeps({ processed: [validPayload.id!] });

    await processWebhookAiGenerated(validPayload, deps);

    expect(deps.downstream.calls).toHaveLength(1);
    expect(deps.metrics.count("webhook.duplicate_ignored")).toBe(0);
  });
});

