# Handoff

Current status for the next session or developer. Guardrails remain in [AGENTS.md](AGENTS.md).

## Completed

1. **Samaki branding**
   - Updated display name to `Samaki` in `app.json`, Android `strings.xml`, iOS `Info.plist`, and iOS `LaunchScreen.storyboard`.
   - Generated Android launcher icons (`mipmap-mdpi` to `mipmap-xxxhdpi`, square + round) and iOS `AppIcon.appiconset` (opaque RGB PNGs `Icon-40` through `Icon-1024`).
   - Added transparent in-app logo at `src/assets/samaki-logo.png`.
2. **Backend contract documented**
   - Read-only inspection of `hrmsystem/backend`; sanitized contract recorded in [API.md](API.md).
3. **API client & first auth feature**
   - Added `src/config/api.ts` (platform dev URLs + HTTPS release guard).
   - Added `src/services/apiClient.ts` (relative paths only, in-memory Bearer token, abort/timeout, `204` handling, `401`/`403`/`429`/network error mapping).
   - Added `src/features/auth/` (`types.ts`, `api.ts`, `useAuth.ts`, `Screen.tsx`) and wired `App.tsx` to `AuthScreen`.
   - Added isolated unit tests in `__tests__/apiClient.test.ts` and `__tests__/authApi.test.ts`; updated `__tests__/App.test.tsx`.

## Last verified checks

- `npx tsc --noEmit` — passed (exit `0`)
- `npm run lint` — passed (exit `0`)
- `npm test` — passed (`3 passed, 3 total`; `10 passed, 10 total`) — uses mocked `fetch`

## Untested / known gaps

- **Live backend:** Not yet tested against a running `hrmsystem` server on port `4000`.
- **Native builds:** No Android emulator/device build or iOS Xcode build run in this environment (iOS requires macOS/Xcode).
- **Release config:** `RELEASE_API_BASE_URL` in `src/config/api.ts` is still a placeholder (`https://replace-me.invalid/api/v1`).
- **Auth gaps:** Refresh-token rotation (`POST /auth/refresh`), persistent secure storage, and Telegram OTP flow are not wired yet.

## Suggested next steps

1. Run `hrmsystem` locally on port `4000`, launch `HR-Mobile` on Android emulator (or physical device with LAN IP), and verify live sign-in → `/auth/me` → sign-out.
2. Confirm whether refresh-token rotation and persistent session storage are needed next, or which read-only HR module comes first (e.g., attendance, leave, announcements).
3. Set the verified HTTPS origin in `src/config/api.ts` before any release build.
