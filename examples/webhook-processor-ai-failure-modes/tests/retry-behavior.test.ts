import { describe, expect, it } from "vitest";
import { processWebhookAiGenerated } from "../src/webhookProcessor.ai-generated";
import { processWebhookBefore } from "../src/webhookProcessor.before";
import { processWebhookFixed } from "../src/webhookProcessor.fixed";
import { DownstreamError } from "../src/types";
import { createDeps, validPayload } from "./testHarness";

describe("retry behavior", () => {
  it.each([
    ["before", processWebhookBefore],
    ["fixed", processWebhookFixed],
  ])("%s retries transient failures with the same idempotency key", async (_, processor) => {
    const deps = createDeps({ failTimes: 2, errorKind: "retryable" });

    await processor(validPayload, deps);

    expect(deps.downstream.calls).toHaveLength(3);
    expect(deps.downstream.calls.map((call) => call.idempotencyKey)).toEqual([
      validPayload.id,
      validPayload.id,
      validPayload.id,
    ]);
  });

  it.each([
    ["before", processWebhookBefore],
    ["fixed", processWebhookFixed],
  ])("%s does not retry non-retryable downstream failures", async (_, processor) => {
    const deps = createDeps({ failTimes: 3, errorKind: "non_retryable" });

    await expect(processor(validPayload, deps)).rejects.toBeInstanceOf(DownstreamError);

    expect(deps.downstream.calls).toHaveLength(1);
  });

  it("ai-generated version retries non-retryable failures and drops idempotency keys", async () => {
    const deps = createDeps({ failTimes: 3, errorKind: "non_retryable" });

    await expect(processWebhookAiGenerated(validPayload, deps)).rejects.toBeInstanceOf(DownstreamError);

    expect(deps.downstream.calls).toHaveLength(3);
    expect(deps.downstream.calls.map((call) => call.idempotencyKey)).toEqual([
      undefined,
      undefined,
      undefined,
    ]);
  });
});

