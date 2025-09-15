% Task 12 — Authentication (Optional for Challenge)

- Goal: align with AGENTS.md guidance on auth while keeping scope minimal.
- Deliverables:
  - Simple JWT-based middleware stub (`src/middlewares/auth.ts`) allowing all in dev but ready to enforce roles later.
  - Route guards placeholder applied to domain routes.
- Steps:
  - Add `auth` middleware that parses Bearer token (if present) and attaches `req.user`.
  - For now, allow requests; log missing/invalid tokens at DEBUG only.
  - Make it easy to switch to strict mode with env flag.
- Acceptance:
  - Routes accept requests without auth in dev; structure exists to enforce auth when required.

---

References: AGENTS.md (Always validate authentication/authorization). PRD.md (auth not required — optional).

