# AI-Generated Code Fails Differently Than Human Code

AI-generated code usually does not fail like beginner code.

It often compiles. It often looks clean. It often follows the local style of the file.

The problem is subtler: it may quietly change retry behavior, remove an idempotency check, rename a telemetry field, log sensitive payloads, or weaken an authorization boundary. In production systems, those are not small refactoring mistakes. They are correctness bugs.

This is why “review AI code carefully” is not enough.

Senior engineers do not review production code only by asking whether it looks reasonable. We review it by asking which invariants the system depends on, and whether the change preserved them.

AI changes the shape of code review. The highest-risk failure is not always bad syntax. It is semantic drift: code that appears equivalent while changing behavior the system relied on.

## The Failure Mode Is Plausibility

AI-generated code has a dangerous advantage over obviously bad code: it is often plausible.

It may use good names. It may simplify branches. It may remove “duplication.” It may convert an awkward function into something more readable.

But production systems are full of behavior that looks awkward for a reason:

- an idempotency check before a side effect,
- a separate error type for malformed input,
- a metric name that dashboards depend on,
- a retry rule that excludes validation failures,
- a tenant check before reading shared state,
- a log sanitizer that protects sensitive fields.

These are not incidental details. They are operational contracts.

Research on LLM-generated code supports this distinction. Tambon et al. identify recurring bug patterns in generated code, including misinterpretations, missing corner cases, hallucinated objects, incomplete generation, and prompt-biased code. Pearce et al. found that generated code in security-relevant scenarios could contain exploitable weaknesses. Sajadi et al. later showed that LLMs often do not proactively warn developers about vulnerable code unless security is explicitly requested.

The practical lesson is not “never use AI.” The lesson is that AI-generated code needs review pressure on the behavior it might have silently changed.

## A Production Example: Webhook Processing

Consider a webhook processor for subscription events.

The business logic sounds simple:

1. receive the webhook,
2. validate the payload,
3. ignore duplicates,
4. call a downstream system,
5. record success,
6. emit metrics.

Now imagine asking AI to “clean up” or “simplify” the handler.

The generated version might look better while breaking the system.

```ts
// Before: duplicate delivery is ignored before side effects.
if (await repository.hasProcessed(event.id)) {
  metrics.increment("webhook.duplicate_ignored");
  return { status: "duplicate" };
}

await downstream.apply(event, { idempotencyKey: event.id });
await repository.markProcessed(event.id);
metrics.increment("webhook.processed");
```

An AI-generated refactor may move or remove the check:

```ts
// AI-generated: plausible, but duplicate events can trigger side effects.
await downstream.apply(event);
await repository.markProcessed(event.id);
metrics.increment("webhook.success");
```

That is not just a code style issue.

It can create duplicate customer-visible effects, break dashboards that depend on `webhook.processed`, and remove the idempotency key that protects downstream retries.

In distributed systems, “at least once” delivery is normal. Duplicate delivery is not an edge case. It is part of the contract.

## Review Generated Code by Invariants

A better review question is:

> What must remain true after this code changes?

For a webhook processor, the invariants might be:

- duplicate events must not create duplicate side effects,
- malformed payloads must fail without retry,
- retryable downstream errors must reuse the same idempotency key,
- non-retryable errors must not retry,
- telemetry names and labels must remain stable,
- sensitive fields must not be written to logs.

Once those invariants are explicit, AI can become more useful. You can ask it to review against the invariants. You can ask it to generate tests for the invariants. You can ask it to compare before and after behavior.

But the invariants must come from engineering judgment. The model does not automatically know which behaviors are load-bearing.

## Common Review vs. Production Review

| Common AI code review | Production invariant review |
| --- | --- |
| Is the code clean? | Did behavior change? |
| Does it compile? | Does it preserve API contracts? |
| Are there obvious bugs? | Did it preserve idempotency, retries, and error taxonomy? |
| Are names readable? | Did telemetry, logging, and alerting contracts change? |
| Are tests present? | Do tests cover failure modes and distributed-system assumptions? |

The second column is slower at first. It is also where production correctness lives.

## A Reusable Prompt

Use this when reviewing AI-generated code:

```text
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

Do not focus on formatting unless it affects correctness.
Return findings grouped by severity.
```

For event-driven systems, add:

```text
Assume duplicate delivery, out-of-order delivery, downstream timeouts,
partial failure, and process restarts are normal operating conditions.
Identify any behavior that is unsafe under those conditions.
```

## AI Code Review Checklist for Production Systems

Before accepting generated code, ask:

- Did the code preserve behavior from the previous implementation?
- Did it preserve API contracts and error semantics?
- Did it preserve idempotency guarantees?
- Did it retry only retryable failures?
- Did it preserve telemetry metric names, labels, and log fields?
- Did it avoid logging secrets, tokens, credentials, or sensitive payloads?
- Did it preserve authorization and tenant boundaries?
- Did it introduce in-memory state where durable or distributed state is required?
- Did it preserve concurrency behavior?
- Did tests verify failure modes, not just the happy path?

## Event Processing Flow

```mermaid
flowchart LR
  A["Webhook received"] --> B["Validate payload"]
  B -->|invalid| C["Reject without retry"]
  B -->|valid| D["Check idempotency store"]
  D -->|duplicate| E["Emit duplicate_ignored metric"]
  D -->|new event| F["Call downstream with idempotency key"]
  F -->|retryable failure| G["Retry with same key"]
  F -->|success| H["Mark processed"]
  H --> I["Emit processed metric"]
```

## What Existing Advice Misses

Most AI coding advice says some version of:

> Use AI, but review the code carefully.

That advice is true but incomplete.

The hard part is defining what “carefully” means in a production system.

For backend and distributed systems engineers, careful review means checking the hidden contracts around reliability, security, observability, and operability. It means asking whether a clean refactor changed behavior under retries, duplicate delivery, partial failure, failover, or high concurrency.

It also means turning review findings into durable validation. If AI identifies an idempotency risk, the best output is not only a comment. The best output is a test that fails when the invariant is broken again.

## The Takeaway

AI can make implementation faster.

But production engineering was never only about implementation speed.

It is about preserving behavior, validating failure modes, protecting users, and making systems operable after the code leaves the pull request.

AI can accelerate implementation. Senior engineers make sure it does not accelerate risk.

## Selected Sources

- Florian Tambon et al., “Bugs in Large Language Models Generated Code: An Empirical Study,” arXiv, 2024. https://huggingface.co/papers/2403.08937
- Hammond Pearce et al., “Asleep at the Keyboard? Assessing the Security of GitHub Copilot’s Code Contributions,” IEEE Symposium on Security and Privacy, 2022. https://arxiv.org/abs/2108.09293
- Amirali Sajadi et al., “Do LLMs consider security? an empirical study on responses to programming questions,” Empirical Software Engineering, 2025. https://link.springer.com/article/10.1007/s10664-025-10658-6
- Zhiqiang Yuan et al., “No More Manual Tests? Evaluating and Improving ChatGPT for Unit Test Generation,” arXiv, 2023. https://huggingface.co/papers/2305.04207
- Vladislav Belozerov et al., “Secure coding with AI - from detection to repair,” Empirical Software Engineering, 2026. https://link.springer.com/article/10.1007/s10664-026-10812-8
- Rares Patcas and Simona Motogna, “An evaluation study of large language models for addressing code quality issues,” Empirical Software Engineering, 2026. https://link.springer.com/article/10.1007/s10664-026-10858-8
- NIST SP 800-218, “Secure Software Development Framework (SSDF) Version 1.1,” 2022. https://csrc.nist.gov/pubs/sp/800/218/final
