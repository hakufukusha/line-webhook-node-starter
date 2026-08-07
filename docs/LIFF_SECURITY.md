# LIFF security notes

The example in `examples/liff/` uses the official LIFF CDN fixed path for **v2.29.1**.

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
