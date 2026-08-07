# Production checklist

## LINE channel

- [ ] Correct Messaging API channel and channel secret identified.
- [ ] Webhook URL uses HTTPS.
- [ ] Webhook URL verification succeeds in LINE Developers Console.
- [ ] `Use webhook` is enabled.
- [ ] Webhook redelivery decision is documented and, if used, enabled deliberately.
- [ ] Channel access token storage and rotation owner are defined.

## Application

- [ ] Raw request bytes are preserved through proxies/framework adapters.
- [ ] Signature verification occurs before JSON parsing.
- [ ] Durable deduplication replaces `MemoryEventStore`.
- [ ] Slow work is moved to a durable queue.
- [ ] Failure policy returns the intended 2xx/non-2xx status.
- [ ] Event ordering assumptions are documented.
- [ ] Unsupported event types are handled safely.

## Data and logs

- [ ] Personal data handled by the feature is identified.
- [ ] Log fields and retention are approved.
- [ ] Raw webhook bodies are not logged by default.
- [ ] Secrets/tokens are excluded from source, logs, tickets, and chat.
- [ ] Deletion/unsend requirements are implemented where message content is stored.

## Delivery

- [ ] Tests pass in CI.
- [ ] Deployment and rollback are tested.
- [ ] Monitoring and alerts are configured.
- [ ] Webhook errors/statistics review owner is named.
- [ ] Access is removed after handoff where required.
- [ ] Known issues and exclusions are delivered.
