# Existing API integration

No service address, route or authentication scheme has been verified. Fill this in for the first approved read before wiring live requests. Use sanitized examples only.

## Contract worksheet

| Item | Value to confirm |
| --- | --- |
| Source | API specification or route reference and revision |
| Environment | Device-reachable test HTTPS origin and API prefix, including any version |
| Operation | Purpose, exact HTTP method, relative path and required role |
| Session | How mobile signs in, sends credentials, renews and signs out |
| Request | Required headers, organization context, path and query parameters |
| Success | Status, content type, minimal redacted body, nullable fields and empty result |
| Failure | Error envelope, expired session, forbidden access and rate limits |

Confirm that the API supports native clients. If the web app relies on browser-only sign-in, establish the supported mobile flow before implementing authentication. Do not assume JWT, a login route or a refresh endpoint.

## Configure the client

For a new project, start with one public constant in `src/config/api.ts`. This reserved example address is intentionally unusable.

```ts
export const API_BASE_URL = 'https://replace-me.invalid';
```

Replace it with the confirmed test base including its path prefix. Use a device-reachable host. On a physical phone, localhost points to the phone. Keep release configuration separate and reject placeholder or test hosts in release builds.

## Request rules

- Accept only service-relative paths from feature code. Preserve the API prefix, encode parameters and send credentials only to the configured service.
- Reuse the server's session scheme. Keep session material in memory by default. If persistent sign-in is required, use platform-protected credential storage. Never bundle database passwords or private API keys.
- Check HTTP status before interpreting the body. Handle an allowed 204 without parsing JSON. Treat malformed or unexpected responses as integration errors.
- For 401, follow the documented session recovery flow. For 403, show access denied. Avoid repeated sign-in attempts or automatic retries of writes.
- Give network failures a visible retry action for reads. Never log tokens, cookies, raw HR records, precise locations or full response bodies.
- On logout, clear session state and cached employee data. Invalidate outstanding requests so late responses cannot repopulate the screen.

Reference — [React Native security guidance](https://reactnative.dev/docs/security).
