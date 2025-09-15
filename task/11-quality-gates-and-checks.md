% Task 11 — Quality Gates and Checks

- Goal: enforce coding standards and review checklist.
- Deliverables:
  - ESLint rules aligned to AGENTS.md (camelCase, no var, no any, imports, etc.).
  - Prettier config (max line length 100).
  - Optional pre-commit hook with lint-staged.
- Steps:
  - Configure ESlint with TS plugin, import rules, and no circular deps if possible.
  - Add scripts to check formatting and lint; ensure CI can run them (optional GA workflow).
- Acceptance:
  - `yarn lint` flags violations; repository is green after formatting and fixes.

---

References: AGENTS.md (Code Review Checklist, Node/TS rules), Repository Coding Style.

