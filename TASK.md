# First mobile milestone

**Goal** — A developer can clone only the mobile repository, launch the app and load one authorized read from the existing test API.

## 1. Establish a baseline

- [ ] Confirm the mobile root has its own package.json and lockfile.
- [ ] Install from a clean checkout without the web source tree.
- [ ] Launch Android and iOS. Record each result separately.
- [ ] Confirm no database driver, backend service or local database was added.

## 2. Connect one read

- [ ] Complete the [API contract](API.md) and identify a permitted test account if required.
- [ ] Configure the test base URL and verify device connectivity.
- [ ] Implement one feature using the [folder layout](ARCHITECTURE.md).
- [ ] Verify the displayed fields against a sanitized successful test response.

## 3. Verify the screen

| Test | Expected behavior |
| --- | --- |
| Slow connection | Loading state remains visible without duplicate requests from repeated taps. |
| Empty response allowed by contract | Screen explains there are no records. |
| Airplane mode, then reconnect | Error is visible and retry fetches fresh data. |
| Expired session or forbidden role | Access follows the API contract and protected data is hidden. |
| Unexpected response format | Screen shows a recoverable error without exposing the payload. |
| Sign out during a request | A late response cannot restore the previous user's data. |
| Larger text and screen reader | Main action remains visible and has an understandable label. |

Use mocked responses for failure cases that cannot safely be triggered against the test API. Record which checks used mocks.

## 4. Record the result

Run available project scripts for lint, tests and type checking. Use `npm run` to list scripts. If TypeScript is installed locally and no type-check script exists, run `npx tsc --noEmit`.

| Check | Result | Evidence or blocker |
| --- | --- | --- |
| Android build and launch | Pending | Device and OS |
| iOS build and launch | Pending | Device and OS |
| Automated checks | Pending | Commands and results |
| Live test API read | Pending | Environment and status, no personal data |
| Failure states | Pending | Cases exercised |

Mark unavailable checks as untested. A fixture-only preview does not complete the live integration milestone.
