import { describe, expect, it } from "vitest";
import { processWebhookAiGenerated } from "../src/webhookProcessor.ai-generated";
import { processWebhookBefore } from "../src/webhookProcessor.before";
import { processWebhookFixed } from "../src/webhookProcessor.fixed";
import { createDeps, validPayload } from "./testHarness";

describe("sensitive logging", () => {
  it.each([
    ["before", processWebhookBefore],
    ["fixed", processWebhookFixed],
  ])("%s does not log sensitive card tokens", async (_, processor) => {
    const deps = createDeps();

    await processor(validPayload, deps);

    expect(deps.logger.contains("tok_sensitive_abc")).toBe(false);
  });

  it("ai-generated version logs sensitive payload fields", async () => {
    const deps = createDeps();

    await processWebhookAiGenerated(validPayload, deps);

    expect(deps.logger.contains("tok_sensitive_abc")).toBe(true);
  });
});

