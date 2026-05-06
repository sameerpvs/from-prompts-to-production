import { describe, expect, it } from "vitest";
import { processWebhookAiGenerated } from "../src/webhookProcessor.ai-generated";
import { processWebhookBefore } from "../src/webhookProcessor.before";
import { processWebhookFixed } from "../src/webhookProcessor.fixed";
import { createDeps, validPayload } from "./testHarness";

describe("telemetry contract", () => {
  it.each([
    ["before", processWebhookBefore],
    ["fixed", processWebhookFixed],
  ])("%s emits the stable processed metric", async (_, processor) => {
    const deps = createDeps();

    await processor(validPayload, deps);

    expect(deps.metrics.count("webhook.processed")).toBe(1);
    expect(deps.metrics.count("webhook.success")).toBe(0);
  });

  it("ai-generated version renames the metric contract", async () => {
    const deps = createDeps();

    await processWebhookAiGenerated(validPayload, deps);

    expect(deps.metrics.count("webhook.processed")).toBe(0);
    expect(deps.metrics.count("webhook.success")).toBe(1);
  });
});

