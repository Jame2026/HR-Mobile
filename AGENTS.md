# Instructions for mobile development

Work only in this mobile repository. Read [README.md](README.md) and [ARCHITECTURE.md](ARCHITECTURE.md) before changing the app. Use [API.md](API.md) for integration details.

## Scope

- Implement only the requested mobile behavior. Keep the web app, backend, migrations and PostgreSQL outside this repository.
- Keep the mobile package manifest and lockfile independent. Avoid relative imports, shared filesystem paths and Git dependencies on the web repo.
- Prefer existing dependencies, React Native primitives, StyleSheet and fetch. Get approval before adding a library or service. Explain which requirement needs it.
- Do not add SQLite, offline synchronization, a duplicate API or speculative modules.
- Use the existing authentication contract. Never invent endpoints, roles, response fields or server business rules.

## Working procedure

1. Inspect the existing scripts, platform configuration and relevant feature. Preserve unrelated changes.
2. Select the smallest change that satisfies the request. If an API detail is missing, identify it precisely and continue with independent UI or test work.
3. Keep test fixtures isolated. Never present simulated data as a live API result.
4. Test the changed behavior and its relevant failure cases. Use [TASK.md](TASK.md) for the initial setup.
5. Report changed files, checks run, actual results and any untested platform or missing contract detail. Do not claim a successful device build from a type check alone.
