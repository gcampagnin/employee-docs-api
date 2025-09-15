% Task 04 — Domain and Repositories (DI)

- Goal: define domain types, repositories with DIP, and services.
- Deliverables:
  - `src/domain/types.ts` for `Employee`, `DocumentType`, `EmployeeDocumentRequirement`, `Document`.
  - `src/repositories/*Repository.ts` interfaces and pg-promise implementations under `src/repositories/pg`.
  - `src/services/*Service.ts` with pure business logic (no HTTP).
- Steps:
  - Define TypeScript types (no `any`), use PascalCase for interfaces.
  - Implement repositories with prepared statements; avoid `SELECT *`.
  - Inject repositories into services to keep HTTP layer thin.
- Acceptance:
  - Unit tests can mock repositories and exercise services independently.

---

References: AGENTS.md (DIP, Node/TS rules). PRD.md (rules: linking, submission, status).

