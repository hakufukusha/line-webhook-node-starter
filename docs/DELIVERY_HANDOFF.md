# Delivery and handoff

A production delivery of a LINE webhook component should make it possible for the receiving team to explain, deploy, test, release, rollback, and operate it without relying on undocumented developer knowledge.

## Minimum delivery set

```text
Source repository / release tag
README and environment-variable reference
Architecture/data-flow note
Automated test result
Webhook verification procedure
Production checklist
Deployment runbook
Rollback runbook
Known issues / exclusions
Access return checklist
Credential rotation/deletion confirmation where required
```

## Acceptance evidence

Recommended evidence:

- LINE Developers Console webhook verification result
- valid/invalid signature test
- duplicate/redelivery test
- outbound reply test if enabled
- staging smoke test
- production smoke test
- release commit/tag
- monitoring screenshot or query reference

Do not place real secrets or customer webhook payloads in the delivery repository.
