% Task 07 — OpenAPI and API Docs

- Goal: document endpoints and status codes via OpenAPI.
- Deliverables:
  - `docs/openapi.yaml` or `src/docs/openapi.ts` with Swagger UI at `/docs` (dev).
  - All endpoints documented: params, bodies, responses, errors.
- Steps:
  - Install swagger tooling (e.g., `swagger-ui-express`, `yamljs`).
  - Mount `/docs` in dev; exclude from prod build if needed.
- Acceptance:
  - `/docs` renders Swagger UI with schemas, examples, and correct status codes.

---

References: AGENTS.md (document endpoints), PRD.md (Documentação).

