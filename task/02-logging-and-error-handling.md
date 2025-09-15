% Task 02 — Logging and Error Handling

- Goal: structured logging with winston and centralized error handling.
- Deliverables:
  - `src/infra/logger.ts` with winston setup (no sensitive data in logs).
  - `src/infra/http-error.ts` with typed HTTP error classes.
  - `src/middlewares/error-handler.ts` mapping errors → status codes (400, 401, 403, 404, 409, 422, 500).
  - Replace all `console` usage with logger.
- Steps:
  - Add `winston`; configure levels DEBUG/ERROR, JSON output to stdout.
  - Create error classes and express error middleware.
  - Ensure unhandled rejections/exceptions are logged and process-exit.
- Acceptance:
  - Any thrown `HttpError` returns JSON `{ code, message }` with correct status.
  - Logs appear via winston; no console.log in codebase.

---

References: AGENTS.md (Logging), REST/HTTP status rules.

