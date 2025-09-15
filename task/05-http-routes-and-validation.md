% Task 05 — HTTP Routes and Validation (Express)

- Goal: implement REST endpoints per PRD with validation.
- Deliverables:
  - Routers in `src/routes/*`: employees, document-types, requirements, documents, pending, system.
  - Validation layer (e.g., `zod` or `yup`) for bodies and queries.
  - Pagination via `limit` and `offset` (AGENTS) on listing endpoints.
- Steps:
  - Implement endpoints:
    - `POST /employees`, `PUT /employees/:employeeId`, `GET /employees/:employeeId/status`.
    - `POST /document-types`.
    - `POST /employees/:employeeId/document-types` (body: `{ add?:[], remove?:[] }`).
    - `POST /employees/:employeeId/documents` (body: `{ documentTypeId, name? }`).
    - `GET /documents/pending?employeeId=&documentTypeId=&limit=&offset=`.
    - `GET /health`.
  - Map service errors to correct HTTP status via error middleware.
- Acceptance:
  - All endpoints return JSON with correct codes, respect pagination contract, and reject invalid payloads with 400/422.

---

References: AGENTS.md (REST rules, status codes, pagination), PRD.md (API section).

