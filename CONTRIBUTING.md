# Contributing

Keep changes reviewable and preserve the security boundary:

1. Do not introduce real credentials, customer payloads, or user identifiers.
2. Preserve access to the exact raw webhook body until signature verification completes.
3. Add or update tests for signature, duplicate, and failure behavior.
4. Document changes that alter production assumptions.
5. Run `npm run check` before submitting a change.
