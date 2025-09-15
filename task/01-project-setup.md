% Task 01 — Project Setup (Express + TS)

- Goal: scaffold a Node.js + TypeScript API following AGENTS.md.
- Deliverables:
  - `package.json` with `type: module`, scripts (`dev`, `build`, `start`, `lint`, `format`, `test`).
  - Express app bootstrap in `src/app.ts`, server in `src/server.ts`.
  - TS config (`tsconfig.json`), ESLint + Prettier config.
  - Makefile targets: `setup`, `run`, `test`, `lint`, `format`.
  - `.env.example` with base vars.
- Steps:
  - Initialize project with yarn and TypeScript.
  - Add Express, dotenv, ts-node-dev, eslint, prettier, jest, supertest, types.
  - Configure ESM (NodeNext) in tsconfig and Jest.
  - Create basic `GET /health` endpoint.
- Acceptance:
  - `make setup` installs deps; `make run` serves `/health` with 200 JSON `{ status: 'ok' }`.
  - Lint and format run without errors.

---

References: AGENTS.md (Node/TS rules, REST guidelines, Logging, Testing). PRD.md (API context, non-functional: health endpoint).

