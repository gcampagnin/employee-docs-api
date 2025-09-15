% Task 09 — Makefile and Yarn Scripts

- Goal: standardize dev commands per repository guidelines.
- Deliverables:
  - Makefile with: `setup`, `run`, `test`, `lint`, `format`.
  - Yarn scripts wired to Makefile.
- Steps:
  - Map `make run` → `yarn dev` (ts-node-dev or nodemon).
  - Map `make test` → `yarn test`.
  - Map `make lint` → `yarn lint` (eslint).
  - Map `make format` → `yarn format` (prettier --write).
- Acceptance:
  - All make targets work from a clean clone and pass.

---

References: Repository Guidelines (Build/Test/Dev Commands), AGENTS.md (Node/TS rules).

