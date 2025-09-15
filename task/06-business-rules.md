% Task 06 — Business Rules Implementation

- Goal: implement core rules: linking/unlinking, submission, status, pending list.
- Deliverables:
  - `EmployeeService`: create/update, getStatus(employeeId).
  - `RequirementService`: batchLink(employeeId, add[], remove[]).
  - `DocumentService`: submit(employeeId, documentTypeId, name?).
  - `PendingService`: list(filter, limit, offset) with total count.
- Steps:
  - Linking creates `employee_document_requirements` with status `pending`.
  - Unlinking removes requirement (or soft delete) and does not erase `documents` history.
  - Submission validates requirement exists and flips status to `submitted` (set `last_submitted_at`).
  - Status: compute `sent` (types with submitted) and `pending` (remaining linked types).
- Acceptance:
  - Unit tests cover happy/alternative flows (already submitted, unlink before submit, invalid type).

---

References: PRD.md (Regras e Comportamentos, Critérios de Aceite).

