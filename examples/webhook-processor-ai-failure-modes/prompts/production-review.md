# Production Review Prompt

Review this AI-generated code for production correctness.

Focus on:

- behavioral changes from the previous implementation
- API contract compatibility
- idempotency
- retry behavior
- error taxonomy
- logging and telemetry changes
- authorization boundaries
- concurrency risks
- performance risks
- missing tests

Assume duplicate delivery, downstream timeouts, partial failure, and process restarts are normal operating conditions.

Do not focus on formatting unless it affects correctness. Return findings grouped by severity.

