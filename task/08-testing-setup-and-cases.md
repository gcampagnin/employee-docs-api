% Task 08 — Testing Setup and Cases (Jest)

- Goal: configure Jest and write tests for core flows.
- Deliverables:
  - Jest config compatible with ESM/TS.
  - Test folders: `test/unit`, `test/integration`.
  - Unit tests for services: linking/unlinking, submission, status.
  - Integration tests for HTTP endpoints with supertest (main and alternative flows).
- Steps:
  - Install `jest`, `ts-jest` or babel-jest for ESM, `supertest`, `sinon` as per AGENTS.
  - Use test database and run migrations before tests; teardown after.
  - Mock Date when needed; ensure tests are independent.
- Acceptance:
  - `make test` runs and passes locally; code coverage threshold target ≥ 70% (aim 85% for core services).

---

References: AGENTS.md (Testing Guidelines), PRD.md (Critérios de Aceite, Métricas).

