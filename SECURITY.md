# Security policy

Do not report real LINE channel secrets, channel access tokens, user data, webhook payloads, or customer credentials in a public GitHub issue.

For a deployment derived from this sample:

- keep credentials in an approved secret manager;
- rotate credentials if accidental disclosure is suspected;
- verify every webhook signature before parsing/processing;
- avoid storing raw webhook content unless the application requires it and retention is defined;
- replace the in-memory event store before production use.

This public sample contains no real LINE credentials or customer data.
