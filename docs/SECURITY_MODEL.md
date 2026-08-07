# Security model

## Signature verification

The channel secret is used as the HMAC-SHA256 key. The exact raw request body is the input. The generated Base64 signature is compared with `x-line-signature` using a timing-safe comparison.

Never:

- parse JSON before signature verification and then serialize it again
- normalize newline characters before verification
- modify escape characters before verification
- log the channel secret
- log the channel access token
- log raw webhook bodies by default

LINE states that webhook source IP addresses are not disclosed and recommends signature verification rather than IP allowlisting as the source-authentication control.

## Secrets

Real credentials must not be committed. `.env.example` contains placeholders only. In production use the platform secret manager and least-privilege access.

Rotate a channel secret if compromise is suspected, after evaluating impact on active services.

## Logs

The sample logs event type, source type, event ID, and redelivery state. It intentionally excludes:

- message text
- raw request body
- user ID / group ID / room ID
- reply token
- channel access token
- channel secret

Projects with a legitimate need for personal-data logging should define purpose, retention, access controls, masking, deletion, and incident response before enabling it.

## Dependency surface

The server runtime uses Node.js built-ins only. This reduces the runtime dependency surface; it does not remove the need to monitor Node.js security releases.
