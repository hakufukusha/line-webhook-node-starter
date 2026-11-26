# LIFF security notes

The example in `examples/liff/` uses the official LIFF CDN fixed path for **v2.32.0**.

## Initialization

Call `liff.init()` when each LIFF page is opened. Configure the LIFF endpoint URL so the page executing `liff.init()` is the endpoint itself or below that path.

## Browser-only profile display

`liff.getProfile()` is appropriate when the profile is needed only in the LIFF client. The included example renders the display name/profile image locally.

## When the server needs user identity

Do **not** send the profile object returned by `liff.getProfile()` or decoded token claims directly to the server as trusted identity.

LINE's guidance is to send the ID token or access token to the server, then validate/use that token through LINE's endpoints before trusting the user information.

## Scopes

Select only the scopes required by the LIFF application. The `profile` scope is required for `liff.getProfile()`.

## SDK version

A fixed CDN path gives predictable behavior. Review LIFF release notes periodically and update deliberately for security fixes, bug fixes, or required features.

## Security review: 2026-11-26

The previous example pinned v2.29.1. LINE announced that CDN fixed paths for v2.20.0 through v2.31.0 were restricted on 2026-11-25. The old example URL returned HTTP 403 during this review; the v2.32.0 fixed URL returned HTTP 200.

LINE also restricted `liff.login()` from affected SDK versions in external and LINE in-app browsers on 2026-11-24. npm bundles are not blocked by the CDN restriction; affected npm versions still require an update to v2.31.1 or later.

The fixed-path integration is retained. v2.31.2 changed how a question mark in a LIFF URL query parameter value is restored during the LIFF-browser redirect. This example does not rewrite LIFF URL parameters or construct a custom login redirect.

Review the official [restriction notice](https://developers.line.biz/ja/news/2026/11/24/liff-sdk-issue/), [vulnerability overview](https://developers.line.biz/ja/news/2026/10/20/liff-sdk-issue/), and [release notes](https://developers.line.biz/ja/docs/liff/release-notes/).

Static checks and mocked initialization checks do not verify LINE authentication. Before deploying the example, verify LIFF launch, profile consent, external-browser login and return, and query parameters with the configured LIFF app in actual LINE and external browsers.
