# Coding Standards and Project Guidelines

## Table of Contents
- [Coding Standards](#coding-standards)
- [REST/HTTP Guidelines](#resthttp-guidelines)
- [Logging](#logging)
- [Node.js / JavaScript / TypeScript](#nodejs--javascript--typescript)
- [Code Review Checklist](#code-review-checklist)
- [SQL / Database Guidelines](#sql--database-guidelines)
- [Testing Guidelines](#testing-guidelines)

---

## Coding Standards

- All source code must be written in English.
- Use **camelCase** for methods, functions, and variables.
- Use **PascalCase** for classes and interfaces.
- Use **kebab-case** for files and directories.
- Avoid abbreviations, but do not use overly long names (more than 30 characters).
- Declare constants for magic numbers with readable names.
- Methods and functions must execute a clear and well-defined action; names must start with a **verb**, never a noun.
- Avoid passing more than 3 parameters. Prefer using objects if necessary.
- Avoid side effects: a method or function should perform either a mutation or a query, never both.
- Never nest more than two `if/else`. Prefer **early returns**.
- Never use flag params to switch behavior. Instead, extract methods/functions with specific behavior.
- Avoid methods longer than **50 lines**.
- Avoid classes longer than **300 lines**.
- Always invert dependencies for external resources using the **Dependency Inversion Principle (DIP)**.
- Avoid blank lines inside methods and functions.
- Avoid comments whenever possible; prefer self-explanatory code.
- Never declare more than one variable on the same line.
- Declare variables as close as possible to where they are used.
- Prefer **composition over inheritance** whenever possible.

---

## REST/HTTP Guidelines

- Use **Express** to map endpoints.
- Follow **REST** for queries, keeping resource names in English and plural.
  Example: `/playlists/:playlistId/videos` or `/customers/:customerId/invoices`
- Use **kebab-case** for compound resources and verbs.
  Example: `scheduled-events` or `process-payment`
- Avoid endpoints with more than **3 resource levels**.
  Example: `/channels/:channelId/playlists/:playlistId/videos/:videoId/comments`
- For mutations, use a combination of REST navigation and verbs with **POST**.
  Example: `/users/:userId/change_password` instead of `PUT /users/:userId`
- Request/response payload format must always be **JSON**, unless explicitly specified otherwise.
- Always validate **authentication** and **authorization**.
- Return codes:
  - `200` → Success
  - `404` → Resource not found
  - `500` → Unexpected error
  - `422` → Business rule error
  - `400` → Bad request (malformed)
  - `401` → Not authenticated
  - `403` → Not authorized
- Document endpoints, methods, and status codes using **OpenAPI**.
- Implement **pagination** with `limit` and `offset` in query strings.
- Implement **partial response** for heavy queries.
- Use **axios** for external API calls.

---

## Logging

- Use **winston** for logging.
- Use levels appropriately:
  - **DEBUG** for debugging/tracing information.
  - **ERROR** for errors requiring investigation.
- Never store logs in files. Redirect them through the process.
- Never log sensitive data (names, addresses, credit cards, etc.).
- Keep log messages clear and concise.
- Never use `console.log` or `console.error`.
- Never silence exceptions; always log them.

---

## Node.js / JavaScript / TypeScript

- All source code must be written in **TypeScript**.
- Use **yarn** as the default dependency manager and script runner.
- Always install **types** when available (e.g., `jest`, `@types/jest`).
- Before finishing a task, validate that typing is correct.
- Prefer **const** over **let** whenever possible.
- Never use **var**.
- Always declare class properties as **private** or **readonly** (avoid `public`).
- Prefer array methods (`find`, `filter`, `map`, `reduce`) over loops (`for`, `while`).
- Always use **async/await**, avoid callbacks.
- Never use `any`. Always use existing or custom types.
- Never use `require`, always use `import`.
- Never use `module.exports`, always use `export`.
- Use `default export` when a file exports only one thing, otherwise use **named exports**.
- Avoid **circular dependencies**.

---

## Code Review Checklist

- Run all tests and ensure they pass.
- Verify code coverage is within the required standard.
- Check formatting against project rules.
- Run the **linter** and fix violations.
- Ensure no best practice is broken.
- Remove stray comments.
- Remove hardcoded values.
- Remove unused imports.
- Remove unused variables.
- Look for opportunities to simplify and clarify code.

---

## SQL / Database Guidelines

- Use **pg-promise** to connect to the database.
- Use **snake_case** for table and column names, always pluralized in English.
- Primary/foreign keys: use singular table name + `_id`.
  Examples: `users → user_id`, `orders → order_id`
- Use **UPPERCASE** for SQL reserved words (`SELECT`, `FROM`, `WHERE`, etc.).
- Always use **JOIN**, not WHERE-based joins.
- Prefer `USING` in joins when possible.
- Never use `*` in `SELECT`. Always specify columns.
- Use `text` for strings (avoid `varchar`).
- Use `int` or `numeric` for numbers (depending on precision).
- Use `timestamptz` for dates.
- Create **indexes** on searchable columns.
- Handle grouping and ordering in the query itself.
- Always specify `ASC` or `DESC` with `ORDER BY`.
- Always use **prepared statements**, never string interpolation.
- Prefer `IN` or `BETWEEN` instead of complex `AND`/`OR` conditions.
- Break lines after `SELECT`, `FROM`, `WHERE`, `GROUP BY`, `ORDER BY`.
- Use **constraints** like `NOT NULL` when appropriate.
- Every table must have `created_at`, `updated_at`.
- For any DB change, create a **migration** (with both apply and rollback).

---

## Testing Guidelines

- Use **jest** for testing scenarios and expectations.
- Use **sinon** for stubs, spies, and mocks.
- Run tests with `yarn test`.
- Place all tests in `/test`. Never mix tests inside `/src`.
- Test files must end with `.test.ts`.
- Tests must be **independent**.
- Follow **Arrange, Act, Assert** or **Given, When, Then**.
- Mock **Date** when it affects test repeatability.
- Integration tests (HTTP, DB, APIs, messaging, filesystem) → `/test/integration`.
- Unit tests → `/test/unit`.
- Test HTTP endpoints with integration tests, covering only main and alternative flows (status codes and error messages).
- Test all **use cases**, including main and at least one alternative flow (exceptions).
- Use **stubs** instead of calling external APIs in use cases.
- Test all **domain rules**, covering all variations and edge cases.
- One **behavior per test**. Avoid large tests.
- Ensure **full coverage**.
- Create consistent assertions to validate expected behavior.
- Always close DB and messaging connections after tests.
- Use **beforeEach** for initialization.

---
