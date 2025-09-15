# Employee Documentation API

REST API to manage employees, document types, their required documents, submissions, and a global pending list. Built with Node.js, Express, and TypeScript, persisting to PostgreSQL. Includes OpenAPI docs, Jest tests, and a Makefile for common workflows.

## Overview
- Manage employees and their required document types
- Submit documents and compute per-employee status (submitted vs. pending)
- Global pending list with pagination and filtering
- OpenAPI 3.0 published at `/openapi.json` with Swagger UI at `/docs`

## Architecture
- Runtime: Node.js (ESM) + Express
- Language: TypeScript, compiled to `dist/`
- DB: PostgreSQL via `pg-promise`
- Layers: HTTP routes → services (business rules) → repositories (DB)
- DI: `createApp(services)` for tests; default app builds real container
- Migrations: TypeScript under `src/migrations`, executed via `dist/scripts/migrate.js`
- Logging: `winston` JSON logs, level via `LOG_LEVEL`
- Testing: Jest (ESM-friendly), unit and integration tests in `test/`

## Prerequisites
- Node.js >= 18.18
- Yarn 1.x
- PostgreSQL 16 (local or via Docker)

Optional via Docker Compose:
- `docker-compose.yml` provides `db` (Postgres) and `app` services

## Environment
Copy the example file and adjust as needed:

```
cp .env.example .env
```

Environment variables supported (from `.env.example`):
- `PORT` (default `3000`)
- `NODE_ENV` (`development` | `test` | `production`)
- `LOG_LEVEL` (`debug`, `info`, ...; default `info`)
- Database: prefer `DATABASE_URL`, or set `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SSL`

## Setup
Fast-path setup compiles, installs, and runs migrations:

```
make setup
# or
yarn setup
```

This will:
- Ensure `.env` exists (copied from `.env.example` if missing)
- Install dependencies
- Build TypeScript (`dist/`)
- Apply DB migrations (`node dist/scripts/migrate.js up`)

## Run
Developer mode with auto-reload:

```
make run
# or
yarn dev
```

Production-like run (after build):

```
yarn build
yarn start
```

Docker Compose (DB + app):

```
docker compose up --build
```

Endpoints:
- Health: `GET /health` → `{ "status": "ok" }`
- Docs: `GET /docs` (Swagger UI), `GET /openapi.json`

## Test, Lint, Format
- Run tests: `make test` or `yarn test`
- Lint code: `make lint` or `yarn lint`
- Format code: `make format` or `yarn format`

Notes:
- Jest runs in ESM mode (`node --experimental-vm-modules`)
- Integration tests use the app factory with stubbed services and do not require a database

## Database Migrations
- Defined in TypeScript under `src/migrations`
- Compiled to `dist/migrations` during `yarn build`
- Apply latest migrations: `yarn migrate:up`
- Roll back one migration: `yarn migrate:down`

## Endpoints (Brief)
- Employees
  - `POST /employees` (422 on invalid CPF)
  - `GET /employees`, `GET /employees/{employeeId}`
  - `PUT /employees/{employeeId}`, `DELETE /employees/{employeeId}`
- Document Types
  - `POST /document-types`, `GET /document-types?active=true|false`
  - `PUT /document-types/{typeId}`, `DELETE /document-types/{typeId}`
- Requirements
  - `POST /employees/{employeeId}/requirements` (batch add/remove)
  - `GET /employees/{employeeId}/status` (submitted vs. pending)
- Documents
  - `POST /employees/{employeeId}/documents` (submit document for a requirement)
- Pending
  - `GET /pending-documents` with filters `employeeId`, `documentTypeId` and pagination

For full details, refer to the live docs at `/docs`.

## Error Handling and Logging
- Error codes: `400` bad request, `404` not found, `409` conflict, `422` business rule (e.g., invalid CPF), `500` internal error
- Responses are JSON with `code` and `message`
- Logs: JSON to stdout using `winston` with level from `LOG_LEVEL`; avoid sensitive data per AGENTS.md

## Limits and Pagination
- Request body sizes: Express JSON parser defaults apply (can be tuned in `src/app.ts` if needed)
- Pagination query params:
  - Either `page` (>=1) and `pageSize` (1–100)
  - Or `limit` (1–100) and `offset` (>=0)
  - Defaults: `limit=20`, `offset=0`

## Deployment (Optional)
- Build once: `yarn build`
- Run DB migrations: `node dist/scripts/migrate.js up`
- Start server: `node dist/server.js`
- Container: see `docker-compose.yml` for a basic production-like setup

## Project Structure
- `src/app.ts` Express app factory and routes mounting
- `src/server.ts` process bootstrap and listeners
- `src/http/*` route handlers, validators, and error mapping
- `src/services/*` business rules
- `src/repositories/*` database access
- `src/migrations/*` database migrations
- `src/docs/openapi.ts` OpenAPI spec + Swagger UI mount
- `test/unit` and `test/integration` tests

## Quickstart Checklist
1) Ensure Postgres is up (`docker compose up db` or local)
2) `make setup`
3) `make run`
4) Visit `http://localhost:3000/health` and `http://localhost:3000/docs`

