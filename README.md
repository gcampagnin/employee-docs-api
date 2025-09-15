# API de Documentação de Colaboradores

API REST para gerenciar colaboradores, tipos de documentos exigidos, seus vínculos (pendências), envios de documentos e a lista global de pendências. Construída com Node.js, Express e TypeScript, persistindo em PostgreSQL. Inclui documentação OpenAPI, testes com Jest e Makefile para fluxos comuns.

## Início Rápido (Docker Compose — recomendado)
- Suba tudo com um único comando (app + Postgres + migrações):

```
docker compose up --build
```

- Acesse:
  - Health: `http://localhost:3000/health`
  - Docs (Swagger): `http://localhost:3000/docs`

- Encerrar e limpar volumes:

```
docker compose down -v
```

- Logs em tempo real:

```
docker compose logs -f app
```

- Rodar testes dentro do container (opcional):

```
docker compose run --rm app yarn test
```

## Visão Geral
- Gerencie colaboradores e os tipos de documentos exigidos
- Registre envios e calcule o status por colaborador (enviados vs. pendentes)
- Lista global de pendências com paginação e filtros
- OpenAPI 3.0 em `/openapi.json` e Swagger UI em `/docs`

## Arquitetura
- Runtime: Node.js (ESM) + Express
- Linguagem: TypeScript, compilado para `dist/`
- Banco: PostgreSQL via `pg-promise`
- Camadas: rotas HTTP → serviços (regras) → repositórios (DB)
- DI: `createApp(services)` para testes; app padrão monta container real
- Migrações: TypeScript em `src/migrations`, executadas via `dist/scripts/migrate.js`
- Logs: `winston` com saída JSON, nível via `LOG_LEVEL`
- Testes: Jest (compatível ESM), testes unitários e de integração em `test/`

## Pré‑requisitos
- Usando Docker Compose: nenhum (recomendado)
- Sem Docker (desenvolvimento local):
  - Node.js >= 18.18
  - Yarn 1.x
  - PostgreSQL 16

## Ambiente
Usando Docker Compose, não é necessário `.env` — o `docker-compose.yml` já fornece as variáveis de ambiente para o app.

Para execução local, copie o arquivo de exemplo e ajuste conforme necessário:

```
cp .env.example .env
```

Variáveis de ambiente suportadas (vide `.env.example`):
- `PORT` (padrão `3000`)
- `NODE_ENV` (`development` | `test` | `production`)
- `LOG_LEVEL` (`debug`, `info`, ...; padrão `info`)
- Banco: prefira `DATABASE_URL`, ou defina `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SSL`

## Setup
Configuração rápida: compila, instala dependências e roda migrações:

```
make setup
# ou
yarn setup
```

Isso irá:
- Garantir `.env` (cópia de `.env.example` se ausente)
- Instalar dependências
- Compilar TypeScript (`dist/`)
- Aplicar migrações (`node dist/scripts/migrate.js up`)

## Execução (sem Docker)
Modo desenvolvimento com auto‑reload:

```
make run
# ou
yarn dev
```

Modo próximo de produção (após build):

```
yarn build
yarn start
```

Atalhos com Make para Docker:

```
make docker-up   # equivalente a docker compose up --build
make docker-down # equivalente a docker compose down -v
```

Endpoints:
- Health: `GET /health` → `{ "status": "ok" }`
- Docs: `GET /docs` (Swagger UI), `GET /openapi.json`

## Testes, Lint e Formatação
- Rodar testes: `make test` ou `yarn test`
- Lint: `make lint` ou `yarn lint`
- Formatador: `make format` ou `yarn format`

Notas:
- Jest roda em modo ESM (`node --experimental-vm-modules`)
- Testes de integração usam a factory do app com serviços stubados e não requerem banco

## Migrações de Banco
- Definidas em TypeScript em `src/migrations`
- Compiladas para `dist/migrations` durante `yarn build`
- Aplicar últimas migrações: `yarn migrate:up`
- Reverter uma migração: `yarn migrate:down`

## Endpoints (Resumo)
- Colaboradores
  - `POST /employees` (422 em CPF inválido)
  - `GET /employees`, `GET /employees/{employeeId}`
  - `PUT /employees/{employeeId}`, `DELETE /employees/{employeeId}`
- Tipos de Documento
  - `POST /document-types`, `GET /document-types?active=true|false`
  - `PUT /document-types/{typeId}`, `DELETE /document-types/{typeId}`
- Vínculos (Pendências)
  - `POST /employees/{employeeId}/requirements` (adicionar/remover em lote)
  - `GET /employees/{employeeId}/status` (enviados vs. pendentes)
- Documentos
  - `POST /employees/{employeeId}/documents` (envio para um requisito)
- Pendências Globais
  - `GET /pending-documents` com filtros `employeeId`, `documentTypeId` e paginação

Para detalhes completos, consulte a documentação em `/docs`.

## Tratamento de Erros e Logs
- Códigos: `400` requisição inválida, `404` não encontrado, `409` conflito, `422` regra de negócio (ex.: CPF inválido), `500` erro interno
- Respostas em JSON com `code` e `message`
- Logs: JSON para stdout usando `winston` com nível de `LOG_LEVEL`; evite dados sensíveis
- Autenticação (opcional): defina `AUTH_MODE=strict` para exigir Bearer Token; padrão permissivo

## Limites e Paginação
- Tamanho de body: padrões do parser JSON do Express (ajustável em `src/app.ts`)
- Paginação por query:
  - `page` (>=1) e `pageSize` (1–100)
  - ou `limit` (1–100) e `offset` (>=0)
  - Padrões: `limit=20`, `offset=0`

## Deploy (Opcional)
- Build: `yarn build`
- Migrações: `node dist/scripts/migrate.js up`
- Start: `node dist/server.js`
- Container: ver `docker-compose.yml` para configuração básica

## Estrutura do Projeto
- `src/app.ts` fábrica do app Express e montagem de rotas
- `src/server.ts` bootstrap de processo e listeners
- `src/http/*` handlers, validadores e mapeamento de erros
- `src/services/*` regras de negócio
- `src/repositories/*` acesso a dados
- `src/migrations/*` migrações de banco
- `src/docs/openapi.ts` OpenAPI + Swagger UI
- `test/unit` e `test/integration` testes

## Checklist Rápido
1) Garanta Postgres ativo (`docker compose up db` ou local)
2) `make setup`
3) `make run`
4) Acesse `http://localhost:3000/health` e `http://localhost:3000/docs`
