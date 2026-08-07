# Architecture

## Boundary

The HTTP boundary is intentionally small:

1. Receive the exact request bytes.
2. Read `x-line-signature`.
3. Verify HMAC-SHA256 against the exact bytes.
4. Parse JSON only after verification succeeds.
5. For each event, check `webhookEventId` against the event store.
6. Run the application handler.
7. Mark the event processed only after successful handling.
8. Return 2xx only when this request has been accepted successfully.

## Why no web framework?

A framework is not inherently unsafe. The sample avoids one so reviewers can see that signature verification occurs before body parsing. If Express, Fastify, Lambda adapters, API Gateway, or another framework is introduced, preserve the raw request bytes exactly for verification.

## Production adapter points

- `EventStore`: replace the memory store with Redis/DB storage.
- `EventHandler`: connect domain logic, queues, commands, or application services.
- `ReplyClient`: wrap outbound Messaging API behavior and retry policy.
- `Logger`: connect to the organization's approved logging/observability platform.

## Slow work

LINE recommends asynchronous processing of webhook events. For production work that may exceed a small, predictable latency budget, use a durable queue:

```text
verified webhook -> durable enqueue -> 2xx
                              |
                              v
                          worker(s)
```

Do not acknowledge a job before it is durably accepted if loss of the event is unacceptable.
