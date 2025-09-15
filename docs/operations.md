# Operations Guide

Operational notes for running and supporting the Employee Documentation API in development and deployment.

## Runtime and Processes
- Single HTTP process (`node dist/server.js`)
- Health endpoint: `GET /health` returns `{ status: "ok" }`
- Graceful failure policy: unexpected errors log and exit non‑zero (let orchestrator restart)

## Configuration
- Source: `.env` file or environment variables
- Prefer `DATABASE_URL` for connection string; falls back to `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SSL`
- Logging level via `LOG_LEVEL` (`debug` recommended in dev)

## Migrations
- Apply: `node dist/scripts/migrate.js up`
- Rollback last: `node dist/scripts/migrate.js down`
- Table `schema_migrations` records applied migrations

## Logging
- `winston` JSON logs to stdout
- Include timestamp, level, message, and error stack when present
- Do not log sensitive data (PII, credentials); follow AGENTS.md guidelines

## Error Handling
- HTTP mapping follows project rules:
  - 400 Bad Request → malformed input, validation errors (UUID, pagination)
  - 404 Not Found → missing resources
  - 409 Conflict → unique constraints (e.g., CPF, document type name)
  - 422 Unprocessable Entity → business validation (invalid CPF)
  - 500 Internal Error → unexpected exceptions
- Response body: `{ code: string, message: string }`

## Limits and Pagination
- JSON body size: Express defaults (adjustable if needed)
- Pagination helpers support either:
  - `page` (>=1) + `pageSize` (1–100)
  - or `limit` (1–100) + `offset` (>=0)
- Defaults: `limit=20`, `offset=0`; server caps `limit` at 100

## Health and Diagnostics
- `GET /health` for liveness
- DB health check is executed on boot and logs outcome
- Increase log level to `debug` for troubleshooting

## Local Development
- Setup: `make setup` (ensures `.env`, installs, builds, migrates)
- Run: `make run` (dev with auto‑reload)
- Tests: `make test`
- Lint/Format: `make lint`, `make format`
- Docker: `docker compose up --build` to run DB and app

## Deployment Hints
- Build once: `yarn build`
- Run migrations during release: `node dist/scripts/migrate.js up`
- Start app: `node dist/server.js`
- Configure env vars via platform secrets manager; avoid committing `.env`

