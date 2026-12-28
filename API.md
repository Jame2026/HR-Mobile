# Existing API integration

Verified read-only from the companion `hrmsystem` Node.js backend (`backend/app.ts`, `backend/routes/index.ts`, `backend/modules/auth/`, `backend/controllers/base.controller.ts`, `backend/middleware/error/error.middleware.ts`). Use sanitized examples only; never store secrets or real personal data here.

## Contract worksheet

| Item | Verified value |
| --- | --- |
| Source | `hrmsystem/backend` (`app.ts`, `routes/index.ts`, `modules/auth/*`, `config/env.ts`) |
| Environment | Dev server default port `4000`, API prefix `/api/v1` (also mounted at `/api`). Release HTTPS origin still needs to be confirmed before production builds. |
| Operations | `POST /auth/login` (public), `POST /auth/refresh` (public), `POST /auth/logout` (public), `GET /auth/me` (authenticated) |
| Session | Bearer JWT access token in `Authorization: Bearer <accessToken>` header; opaque `refreshToken` rotated via `POST /auth/refresh` and revoked via `POST /auth/logout`. Stored in memory by default. |
| Request | JSON body `{ email, password }` for login (`email` accepts an email address or phone number, min 6-char password). `{ refreshToken }` for refresh. Optional `{ refreshToken }` for logout. |
| Success | `200` JSON `{ success: true, message, data }`; paginated lists include `pagination`; `204` has an empty body. |
| Failure | JSON `{ success: false, message, details?, requestId? }`. `401` on missing/invalid/expired token, `403` on forbidden access, `429` on login lockout (with `details.retryAfterSeconds`). |

### Sanitized response shapes

- `POST /auth/login` → `data`:
  ```json
  {
    "accessToken": "<jwt>",
    "refreshToken": "<opaque>",
    "expiresAt": 0,
    "telegramOtpEnabled": false,
    "user": { "id": "<id>", "email": "user@example.com", "role": "STAFF" },
    "employee": {
      "id": "<id>",
      "employeeCode": "EMP-001",
      "firstName": "Jane",
      "lastName": "Doe",
      "email": "user@example.com",
      "phone": null,
      "role": "STAFF",
      "branchId": null,
      "department": null
    }
  }
  ```
  `employee` may be `null`.

- `GET /auth/me` → `data`:
  ```json
  {
    "id": "<id>",
    "email": "user@example.com",
    "role": "STAFF",
    "created_at": null,
    "last_sign_in_at": null,
    "user_metadata": {},
    "app_metadata": {},
    "employee": null
  }
  ```
  When linked, `employee` includes `id`, `employeeCode`, `firstName`, `lastName`, `phone`, `department`, `position`, `branchId`, `workLocationId`, `role`, `status`.

## Must-have module contracts (verified read-only)

### Attendance (`/attendance`)
- `GET /attendance/my-shift-today` — today's shift window and whether a late/early reason is required.
- `GET /attendance/my-site` — caller's assigned site/branch (geofence, hours, grace) and default work location.
- `GET /attendance/geofence-state?date=YYYY-MM-DD` — caller's `todayRecord` (`id`, `clock_in`, `clock_out`, `notes`), `outsideTasks`, and `shiftAssignments`.
- `POST /attendance/check-in` — body `{ latitude?, longitude?, notes?, lateReason?, earlyReason? }`. Returns `201`.
- `POST /attendance/check-out` — body `{ latitude?, longitude?, notes?, lateReason?, earlyReason?, accuracy?, closeOutsideSession?, timestamp? }`. Returns `200`.

### Working Outside (`/working-outside`)
- `GET /working-outside?employeeId=&work_status=` — `work_status` in `pending | checked_in | checked_out`. Returns serialized rows (`id`, `title`, `description`, `from_date`, `to_date`, `work_status`, `work_address`, `work_checked_in_at`, `work_checked_out_at`, `status`).
- `POST /working-outside` — body `{ employeeId?, title, description?, workDate, address?, latitude?, longitude?, accuracyM?, requestApproval }`. Returns `201` `{ id }`.
- `POST /working-outside/check-in` — body `{ record_id?, employee_id?, employee_code?, latitude, longitude, accuracy_m?, address?, reason? }`.
- `POST /working-outside/check-out` — body `{ record_id?, employee_code?, latitude, longitude, accuracy_m?, address?, reason?, finish_day?, early_reason? }`.

### Leave (`/leaves`)
- `GET /leaves?branchId=&employeeId=&includeReviewing=` — returns leave requests visible to the caller (`id`, `employee_id`, `leave_type`, `start_date`, `end_date`, `days`, `period`, `reason`, `status`, `created_at`, `employees`, `managed_by_global_approval`).
- `POST /leaves/apply` — body `{ leaveTypeId, startDate, endDate, days, reason?, period?, start_minute?, end_minute? }`. `period` in `daily | hourly | half` (annual leave only). Returns `201`.
- `POST /leaves/:id/cancel` — body `{ reason? }`.
- `GET /leaves/:id/decision-state` — returns `{ status, evaluation }` (`state`, `eligibleStepIds`, etc.) for server-authorized approvers.
- `POST /leaves/:id/decision` — requires UUID `Idempotency-Key` header; body `{ action: 'approve' | 'reject', stepId, note? }`. (Requests with `managed_by_global_approval: true` must use `/approval-flows`.)

### Notifications (`/notifications`)
- `GET /notifications?unread=&limit=&entityId=&since=` — returns notifications for the caller (`id`, `title`, `message`, `type`, `source`, `entity_id`, `is_read`, `created_at`).
- `POST /notifications/:id/read` — marks one notification read.
- `POST /notifications/read` — body `{ ids?: string[], all?: boolean }`.

### Announcements (`/announcements`)
- `GET /announcements?branchId=<uuid>` — returns announcements visible to the caller (`id`, `title`, `content`, `category`, `priority`, `author_name`, `author_role`, `pinned`, `visible_to`, `published_at`, `urgent_alert_hours`, `view_count`, `branch_id`).
- `GET /announcements/acknowledgements` — returns `string[]` of acknowledged announcement IDs.
- `GET /announcements/urgent` — returns `{ announcements, acceptedIds }`.
- `POST /announcements/:id/acknowledge` — acknowledges an announcement.

### Approvals (`/approval-flows` & `/leaves`)
- Pending leave approvals are surfaced from `GET /leaves?includeReviewing=true` (items with `status === 'pending'` for which the caller is a reviewer or eligible approver).
- `GET /approval-flows/reviews/:id` — returns review details for flow-managed requests.
- `POST /approval-flows/reviews/:id/decisions` — submits an approval flow decision.
- Legacy policy leaves use `GET /leaves/:id/decision-state` and `POST /leaves/:id/decision`.

## Configure the client

Public API base URL is selected in [src/config/api.ts](src/config/api.ts):

- Android emulator (`__DEV__`): `http://10.0.2.2:4000/api/v1`
- iOS simulator (`__DEV__`): `http://localhost:4000/api/v1`
- Physical phone (`__DEV__`): replace the host with your PC's LAN IP (`http://<LAN-IP>:4000/api/v1`)
- Release builds: must provide a verified `https://` origin (placeholder / `localhost` hosts are rejected).

## Request rules

- Accept only service-relative paths from feature code. Preserve the API prefix, encode parameters and send credentials only to the configured service.
- Keep session material in memory by default. Never bundle database passwords or private API keys.
- Check HTTP status before interpreting the body. Handle an allowed `204` without parsing JSON. Treat malformed or unexpected responses as integration errors.
- For `401`, clear session state and return the user to sign-in. For `403`, show access denied. Avoid repeated sign-in attempts or automatic retries of writes.
- Give network failures a visible retry action for reads. Never log tokens, cookies, raw HR records, precise locations or full response bodies.
- On logout, clear session state and cached employee data. Invalidate outstanding requests so late responses cannot repopulate the screen.

Reference — [React Native security guidance](https://reactnative.dev/docs/security).
