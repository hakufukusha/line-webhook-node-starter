# Test report

Date: 2026-08-07
Environment used for local verification: Node.js v22.16.0 / TypeScript 5.8.3

## Result

```text
TypeScript typecheck: PASS
Compiled test suite: 13 / 13 PASS
Repository safety check: PASS
```

## Covered behavior

1. Official LINE signature-verification example matches expected signature.
2. Modified raw body is rejected.
3. Missing/malformed signature is rejected.
4. Health endpoint responds.
5. LINE webhook verification request (`events: []`) succeeds.
6. Valid signed webhook invokes the event handler.
7. Invalid signature is rejected before event processing.
8. Duplicate `webhookEventId` is processed once.
9. Failed event is not marked processed and can succeed on redelivery.
10. Malformed JSON with a valid signature returns 400.
11. Oversized webhook body returns 413.
12. Non-POST request to webhook endpoint returns 405.
13. In-memory processed-event IDs expire after the configured TTL.

The in-memory event store is intentionally a demo adapter and is not considered production-ready. See `PRODUCTION_CHECKLIST.md` and `WEBHOOK_REDELIVERY.md`.
