# Official LINE references

Reviewed for this starter on 2026-08-07.

- Receive messages (webhook)  
  https://developers.line.biz/en/docs/messaging-api/receiving-messages/
- Verify webhook signature  
  https://developers.line.biz/en/docs/messaging-api/verify-webhook-signature/
- Messaging API reference  
  https://developers.line.biz/en/reference/messaging-api/
- LINE Messaging API SDK for Node.js  
  https://github.com/line/line-bot-sdk-nodejs
- Developing a LIFF app  
  https://developers.line.biz/en/docs/liff/developing-liff-apps
- Using user data in LIFF apps and servers  
  https://developers.line.biz/en/docs/liff/using-user-profile/
- LIFF release notes  
  https://developers.line.biz/en/docs/liff/release-notes

Important implementation points captured from the official documentation:

- Verify the signature before processing webhook event objects.
- Signature input is the exact received request body and HMAC-SHA256 key is the channel secret.
- Do not modify/deserialize the request body before verification.
- LINE recommends asynchronous webhook processing.
- Detect duplicates with `webhookEventId`.
- Redelivery may change arrival order; inspect `timestamp` if order matters.
- The official Node.js Messaging API SDK requires Node.js 22 or later at the time of review.
- LIFF v2.32.0 is the current release verified on 2026-11-26. Earlier review notes date from 2026-08-07.
