# Minimal LIFF example

1. Add a LIFF app to a LINE Login channel.
2. Select the `profile` scope if this example should call `liff.getProfile()`.
3. Replace `YOUR_LIFF_ID` in `index.html`.
4. Serve this folder from the HTTPS endpoint URL configured for the LIFF app.
5. Open the LIFF URL.

The SDK path is pinned to LIFF v2.29.1 for reproducibility.

This example is client-only. If server-side identity is required, send an ID token or access token to the server and validate it according to LINE's official guidance. Do not treat the client-supplied `getProfile()` result as authenticated server-side identity.
