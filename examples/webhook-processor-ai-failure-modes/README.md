# Webhook Processor AI Failure Modes

This small TypeScript project supports the article **AI-Generated Code Fails Differently Than Human Code**.

It demonstrates a production-shaped failure: an AI-generated refactor can compile and look cleaner while breaking hidden invariants around idempotency, retry semantics, telemetry, and sensitive logging.

## What to Inspect

- `src/webhookProcessor.before.ts` preserves the original production invariants.
- `src/webhookProcessor.ai-generated.ts` looks plausible but breaks important behavior.
- `src/webhookProcessor.fixed.ts` restores correctness.
- `tests/*` encode the invariants as executable checks.

## Run

```bash
npm install
npm test
```

The tests intentionally assert that the AI-generated implementation violates the invariants. The point is not that AI cannot produce useful code; the point is that production correctness must be made explicit and tested.

## Production Invariants

- Duplicate webhook delivery must not create duplicate side effects.
- Malformed payloads must be rejected without retry.
- Retryable downstream failures must reuse the same idempotency key.
- Non-retryable failures must not retry.
- Telemetry metric names and labels must remain stable.
- Sensitive payload fields must not be logged.

