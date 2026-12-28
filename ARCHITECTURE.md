# Mobile architecture

## Ownership

| Owner | Responsibilities |
| --- | --- |
| Mobile repository | Native projects, mobile dependencies, screens, device permissions, request handling and temporary UI state |
| Existing Node.js API in the web project | Authentication, authorization, business rules and database operations |
| PostgreSQL | Authoritative business records, accessed by the server |

The mobile build must work without a checkout of the web project. The running app needs network access to the deployed service for live data. A development machine can run that service separately if needed.

## Start with one feature

Create files when they have real responsibilities. Replace FEATURE with the name of the first approved feature.

```text
App.tsx
src/
  config/api.ts
  services/apiClient.ts
  features/FEATURE/
    Screen.tsx
    useFeature.ts
    api.ts
    types.ts
```

| File | Job |
| --- | --- |
| App.tsx | Compose the app and select the initial screen. Add navigation when there is another destination. |
| config/api.ts | Select the public API base URL for the build. |
| services/apiClient.ts | Use fetch, attach the established session, handle cancellation and normalize transport errors. |
| features/FEATURE/api.ts | Own the endpoint, validate the response and map it to screen data. |
| features/FEATURE/useFeature.ts | Coordinate loading, empty, success and error states. Ignore obsolete responses. |
| features/FEATURE/Screen.tsx | Render accessible React Native controls and dispatch user actions. |
| features/FEATURE/types.ts | Define feature-specific request, response and display types when needed. |

## Request lifecycle

For a read, the screen asks the hook to load. The hook calls the feature API, which passes a relative path to the shared client. The feature validates the response before the hook updates the screen. Cancel pending requests on unmount and discard results from a previous session.

For a future write, lock the submit action while pending. Display success only after server confirmation. If a timeout leaves the outcome unknown, reconcile with the server before resubmitting. Keep unsent actions out of persistent storage.

Use component state first. Move repeated UI into shared components only after a second feature needs it. Keep session handling shared across features.
