# Project context

Quick snapshot of the **Samaki** mobile repository. Keep guardrails in [AGENTS.md](AGENTS.md), architecture in [ARCHITECTURE.md](ARCHITECTURE.md), and endpoint details in [API.md](API.md).

## Identity & stack

- **App display name:** `Samaki` (native RN module registration name remains `HrmsMobile`)
- **Logo asset:** `src/assets/samaki-logo.png` (also generated into Android `mipmap-*` and iOS `AppIcon.appiconset`)
- **Stack:** React Native `0.89.1`, React `19.3.0`, TypeScript, Jest, ESLint (Community CLI, independent lockfile)
- **Local dev server:** Metro on port `8081`

## Backend integration

- **Companion backend (separate repo, never imported here):** `hrmsystem/backend` (Node.js/Express + Prisma/PostgreSQL)
- **Base prefix & default port:** `/api/v1` on port `4000` (see `src/config/api.ts`)
  - Android emulator: `http://10.0.2.2:4000/api/v1`
  - iOS simulator: `http://localhost:4000/api/v1`
  - Physical phone: replace `DEV_HOST` with machine LAN IP
  - Release builds: must replace `RELEASE_API_BASE_URL` with a verified `https://` origin
- **Auth model:** Bearer JWT access token in memory + opaque refresh token (`POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`)

## Current scope

- **Implemented:** App branding (Samaki name/logo/icons), shared `fetch` client (`src/services/apiClient.ts`), and `src/features/auth/` (sign-in, `/auth/me` profile view/refresh, sign-out).
- **Not yet implemented:** Automatic refresh-token rotation, persistent secure credential storage, Telegram OTP flow, navigation, and additional HR modules (attendance, leave, missions, payroll, etc.).
