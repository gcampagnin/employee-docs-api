# Guia de Operações

Notas operacionais para executar e dar suporte à API de Documentação de Colaboradores em desenvolvimento e produção.

## Runtime e Processos
- Processo HTTP único (`node dist/server.js`)
- Health endpoint: `GET /health` retorna `{ status: "ok" }`
- Política de falha: erros inesperados são logados e o processo sai com status != 0 (permite restart pelo orquestrador)

## Configuração
- Fonte: arquivo `.env` ou variáveis de ambiente
- Prefira `DATABASE_URL` para a conexão; fallback para `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SSL`
- Nível de log via `LOG_LEVEL` (`debug` recomendado em dev)

## Migrações
- Aplicar: `node dist/scripts/migrate.js up`
- Reverter a última: `node dist/scripts/migrate.js down`
- A tabela `schema_migrations` registra as migrações aplicadas

## Logging
- Logs JSON com `winston` para stdout
- Incluir timestamp, nível, mensagem e stack quando houver
- Não registrar dados sensíveis (PII, credenciais)

## Tratamento de Erros
- Mapeamento HTTP conforme regras do projeto:
  - 400 Bad Request → input malformado, validação (UUID, paginação)
  - 404 Not Found → recursos ausentes
  - 409 Conflict → restrições de unicidade (ex.: CPF, nome de tipo de documento)
  - 422 Unprocessable Entity → validação de negócio (CPF inválido)
  - 500 Internal Error → exceções inesperadas
- Corpo de resposta: `{ code: string, message: string }`

## Limites e Paginação
- Tamanho de JSON: padrões do Express (ajustável se necessário)
- Helpers de paginação suportam:
  - `page` (>=1) + `pageSize` (1–100)
  - ou `limit` (1–100) + `offset` (>=0)
- Padrões: `limit=20`, `offset=0`; servidor limita `limit` a 100

## Saúde e Diagnóstico
- `GET /health` para liveness
- Health check do DB é executado no boot e loga o resultado
- Aumente `LOG_LEVEL` para `debug` em troubleshooting

## Desenvolvimento Local
- Setup: `make setup` (garante `.env`, instala, compila, migra)
- Executar: `make run` (dev com auto‑reload)
- Testes: `make test`
- Lint/Format: `make lint`, `make format`
- Docker: `docker compose up --build` para subir DB e app

## Dicas de Deploy
- Build: `yarn build`
- Migrações na release: `node dist/scripts/migrate.js up`
- Start do app: `node dist/server.js`
- Configure env vars no secrets manager da plataforma; evite commitar `.env`
