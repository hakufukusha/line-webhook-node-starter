# Webhook redelivery and duplicate processing

LINE may send the same webhook event more than once. When redelivery is enabled, a non-2xx response can cause the webhook to be sent again.

LINE documents two fields relevant here:

- `webhookEventId`: use this to detect duplicate events.
- `deliveryContext.isRedelivery`: indicates a redelivered event.

Redelivery can also change event arrival order, so use the event `timestamp` when business logic depends on ordering.

## Included behavior

The sample:

1. checks the event ID before handling;
2. processes an unhandled event;
3. marks it processed only after success;
4. returns `500` if processing fails;
5. skips an already processed event if it arrives again.

This prevents the common failure mode where an event is marked complete before the side effect succeeds.

## Production storage

`MemoryEventStore` is not production-safe because it loses state on restart and is isolated per process.

Prefer one of:

- database table with a unique constraint on `webhookEventId`
- Redis with persistence and an atomic `SET NX` design appropriate to your failure semantics
- durable message system with a deduplication key

The exact implementation must account for transaction boundaries between the dedupe record and the business side effect.
