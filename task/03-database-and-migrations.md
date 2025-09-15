% Task 03 — Database and Migrations (PostgreSQL + pg-promise)

- Goal: provision DB layer aligned to SQL guidelines.
- Deliverables:
  - `src/infra/db.ts` using `pg-promise` with connection via env.
  - Migration system (e.g., `node-pg-migrate` or simple custom runner).
  - Tables (snake_case, plural): `employees`, `document_types`, `employee_document_requirements`, `documents` with timestamps.
  - Indexes on searchable columns (employee name, document type, FKs).
- Steps:
  - Install `pg-promise` and migration tool.
  - Create up/down migrations with constraints (PK, FK, NOT NULL).
  - Use `timestamptz` and explicit `ASC/DESC` where needed.
- Acceptance:
  - `make setup` runs migrations successfully.
  - DB connection health-checked on boot; errors logged properly.

---

References: AGENTS.md (SQL/Database Guidelines). PRD.md (data model section).

