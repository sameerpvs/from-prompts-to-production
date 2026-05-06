# Production Invariants

The webhook processor is intentionally small, but the invariants are production-shaped.

1. Duplicate delivery must be ignored before downstream side effects.
2. Malformed payloads must produce a validation failure and must not be retried.
3. Retryable downstream failures may be retried, but each attempt must use the same idempotency key.
4. Non-retryable downstream failures must fail immediately.
5. Metric names and labels are contracts with dashboards and alerts.
6. Logs must never include secrets, tokens, or full sensitive payloads.

These are the behaviors an AI-generated refactor is likely to damage while still producing code that looks clean.

