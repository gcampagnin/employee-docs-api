# PRD — API de Gerenciamento de Documentação de Colaboradores

## 1. Contexto
Desenvolver uma API RESTful (JSON) para criação e acompanhamento do fluxo de documentação obrigatória de colaboradores para uma empresa. A API deve permitir que o time de RH gerencie os colaboradores, os tipos de documentos necessários e monitore as pendências de envio.

- **Ponto Central:** Cada colaborador pode ser vinculado a um ou mais tipos de documentos obrigatórios. O envio de um documento (representado por seus metadados) cumpre a pendência daquele tipo para o colaborador.

## 2. Objetivos
- **Gerenciamento Centralizado:** Permitir que o RH cadastre e atualize colaboradores e os tipos de documentos exigidos.
- **Rastreabilidade:** Vincular tipos de documentos a colaboradores, criando um registro claro das pendências.
- **Acompanhamento:** Registrar o envio de documentos para dar baixa nas pendências.
- **Visibilidade:** Oferecer endpoints para consultar o status da documentação de um colaborador específico e listar todas as pendências da empresa.

## 3. Escopo (MVP)
- CRUD completo para **Colaboradores** (`Employee`).
- CRUD completo para **Tipos de Documento** (`DocumentType`).
- Endpoint para vincular e desvincular **Tipos de Documento** a um **Colaborador** em lote.
- Endpoint para registrar o envio de um **Documento** (apenas metadados, sem upload de arquivo).
- Endpoint de consulta de status por **Colaborador** (documentos enviados vs. pendentes).
- Endpoint de listagem global de todas as pendências, com filtros e paginação.

## 4. Fora de Escopo (MVP)
- **Upload e Armazenamento de Arquivos:** Não haverá manipulação ou armazenamento de arquivos binários (ex: PDF, JPG).
- **Fluxos de Aprovação:** Processos de revisão, aprovação ou rejeição de documentos estão fora de escopo.
- **Versionamento de Documentos:** Apenas o envio mais recente é considerado para o status da pendência.
- **Autenticação e Autorização Avançada:** O acesso aos endpoints não será protegido por um sistema de usuários/login (ex: JWT) no MVP. Assume-se um ambiente de serviço interno.
- **Integrações Externas:** Conexões com serviços como S3, SSO ou plataformas de assinatura eletrônica não fazem parte do escopo inicial.

## 5. Personas e Casos de Uso
- **Admin/RH:**
    - Cadastra, atualiza, consulta e remove colaboradores.
    - Cria, atualiza e consulta os tipos de documentos padrão da empresa.
    - Vincula um conjunto de documentos necessários a um novo colaborador.
    - Registra o recebimento de um documento de um colaborador.
    - Consulta o status de documentação de um colaborador específico.
    - Gera uma lista de todas as pendências da empresa para acompanhamento.
- **Colaborador:** Não interage diretamente com a API. É uma entidade gerenciada pelo sistema.
- **Sistemas Internos:** Outros sistemas (como um portal de RH) podem consumir esta API para fornecer interfaces aos usuários finais.

## 6. Requisitos Funcionais

**RF01: Gerenciar Colaboradores**
- Deve ser possível criar um colaborador com `name`, `documentCpf` (CPF) e `hiredAt` (data de contratação).
- Deve ser possível atualizar os dados de um colaborador.
- Deve ser possível obter os dados de um colaborador específico.
- Deve ser possível listar todos os colaboradores (com paginação).
- Deve ser possível remover um colaborador.

**RF02: Gerenciar Tipos de Documento**
- Deve ser possível criar um tipo de documento com um `name` único (ex: "RG", "Comprovante de Endereço").
- Deve ser possível atualizar o nome de um tipo de documento.
- Deve ser possível listar todos os tipos de documento.
- Deve ser possível desativar (soft delete) ou remover um tipo de documento.

**RF03: Gerenciar Vínculos de Documentos (Pendências)**
- Deve ser possível, em uma única requisição, adicionar e/ou remover múltiplos vínculos de tipos de documento para um colaborador.
- Ao vincular um `DocumentType`, uma pendência (`pending`) deve ser criada para o colaborador.
- Ao desvincular, a pendência correspondente deve ser removida. O histórico de documentos já enviados para aquele tipo não deve ser apagado.

**RF04: Registrar Envio de Documento**
- Deve ser possível registrar que um colaborador enviou um documento de um tipo específico.
- O ato de registrar o envio deve atualizar o status da pendência para `submitted`.
- Não há upload de arquivo, apenas o registro dos metadados do envio.

**RF05: Consultar Status de Documentação**
- Deve haver um endpoint que, para um dado colaborador, retorne duas listas: os tipos de documentos já enviados (`submitted`) e os ainda pendentes (`pending`).

**RF06: Listar Pendências Globais**
- Deve haver um endpoint para listar todas as pendências ativas (`pending`) de todos os colaboradores.
- A listagem deve ser paginada.
- A listagem deve permitir filtros por `employeeId` e/ou `documentTypeId`.

## 7. Modelagem de Dados (Proposta Refinada)

A modelagem original com `EmployeeDocumentRequirement` e `Document` é boa, mas pode ser simplificada para o MVP, unificando a pendência e o registro do envio em uma única tabela-pivô. Isso reduz a redundância e simplifica a lógica de negócio.

- **Employee**
    - `id` (UUID, PK)
    - `name` (string)
    - `documentCpf` (string, unique)
    - `hiredAt` (datetime)
    - `createdAt` (datetime), `updatedAt` (datetime)

- **DocumentType**
    - `id` (UUID, PK)
    - `name` (string, unique)
    - `active` (boolean, default true)
    - `createdAt` (datetime), `updatedAt` (datetime)

- **DocumentRequirement** (Tabela-pivô que representa o vínculo e o status)
    - `id` (UUID, PK)
    - `employeeId` (FK Employee)
    - `documentTypeId` (FK DocumentType)
    - `status` (enum: `pending` | `submitted`, default `pending`)
    - `submittedAt` (datetime | null) - *Armazena a data do último envio.*
    - `metadata` (JSON | null) - *Campo flexível para guardar metadados do último envio, como `name` opcional.*
    - `createdAt` (datetime), `updatedAt` (datetime)
    - *Constraint: UNIQUE(`employeeId`, `documentTypeId`)*

**Lógica Simplificada:**
1.  A pendência é criada com a inserção de um registro em `DocumentRequirement` com status `pending`.
2.  O envio de um documento atualiza o registro correspondente em `DocumentRequirement`, mudando o `status` para `submitted`, preenchendo `submittedAt` e, opcionalmente, `metadata`.
3.  Isso elimina a necessidade de uma tabela `Document` separada apenas para o histórico, que pode ser adicionada no futuro se o versionamento se tornar um requisito.

## 8. API Endpoints (Especificação Detalhada)

#### 8.1. Health Check
- `GET /health`
    - **Resposta (200 OK):** `{ "status": "ok", "timestamp": "..." }`

#### 8.2. Employees
- `POST /employees`
    - **Body:** `{ "name": "string", "documentCpf": "string", "hiredAt": "ISO_8601_string" }`
    - **Resposta (201 Created):** Objeto do colaborador criado.
- `GET /employees`
    - **Query Params:** `?page=1&pageSize=20`
    - **Resposta (200 OK):** `{ "items": [...], "page": 1, "pageSize": 20, "total": 100 }`
- `GET /employees/:employeeId`
    - **Resposta (200 OK):** Objeto do colaborador.
- `PUT /employees/:employeeId`
    - **Body:** `{ "name": "string"?, "hiredAt": "ISO_8601_string"? }` (CPF não deve ser alterado)
    - **Resposta (200 OK):** Objeto do colaborador atualizado.
- `DELETE /employees/:employeeId`
    - **Resposta (204 No Content):**

#### 8.3. Document Types
- `POST /document-types`
    - **Body:** `{ "name": "string" }`
    - **Resposta (201 Created):** Objeto do tipo de documento criado.
- `GET /document-types`
    - **Query Params:** `?active=true`
    - **Resposta (200 OK):** Lista de tipos de documento.
- `PUT /document-types/:typeId`
    - **Body:** `{ "name": "string"?, "active": "boolean"? }`
    - **Resposta (200 OK):** Objeto do tipo de documento atualizado.

#### 8.4. Document Requirements (Vínculos e Status)
- `POST /employees/:employeeId/requirements` (Operação em lote para vincular/desvincular)
    - **Body:** `{ "add": ["typeId1", "typeId2"], "remove": ["typeId3"] }`
    - **Comportamento:** Operação transacional. Cria/remove registros na tabela `DocumentRequirement`.
    - **Resposta (200 OK):** Status atualizado do colaborador (ver `GET /employees/:employeeId/status`).
- `GET /employees/:employeeId/status`
    - **Resposta (200 OK):** `{ "employee": {...}, "submitted": [ { "documentTypeId": "...", "name": "...", "submittedAt": "..." } ], "pending": [ { "documentTypeId": "...", "name": "..." } ] }`

#### 8.5. Document Submission
- `POST /employees/:employeeId/documents`
    - **Body:** `{ "documentTypeId": "string", "metadata": { "name": "CPF - Frente" }? }`
    - **Comportamento:** Acha o `DocumentRequirement` correspondente e atualiza seu status para `submitted`.
    - **Resposta (200 OK):** Objeto do `DocumentRequirement` atualizado.
    - **Erro (400 Bad Request):** Se o `documentTypeId` não estiver vinculado ao colaborador.

#### 8.6. Global Pending List
- `GET /pending-documents`
    - **Query Params:** `?employeeId=uuid&documentTypeId=uuid&page=1&pageSize=20`
    - **Resposta (200 OK):** `{ "items": [ { "employeeId", "employeeName", "documentTypeId", "documentTypeName", "hiredAt" } ], "page": 1, "pageSize": 20, "total": 50 }`
    - **Ordenação Padrão:** `employeeName` ASC, depois `documentTypeName` ASC.

## 9. Requisitos Não Funcionais
- **Plataforma:** Node.js com TypeScript, usando o framework Fastify.
- **Persistência:** Banco de dados SQL (**PostgreSQL** ou **MySQL**). O projeto deve incluir scripts de migração (ex: usando Knex.js ou Prisma).
- **Containerização:** O ambiente de desenvolvimento deve ser gerenciado via Docker e `docker-compose.yml`, facilitando a configuração e execução.
- **Observabilidade:** Logs estruturados em JSON. Não logar dados sensíveis em texto puro (ex: mascarar CPF).
- **Segurança:** Validação de todos os payloads de entrada (ex: usando Zod ou `fastify-type-provider-zod`). Validação de formato e algoritmo do CPF.
- **Performance:** Respostas de endpoints de listagem paginados devem ter um P95 < 500ms em ambiente de desenvolvimento.
- **Qualidade:** Cobertura de testes unitários e/ou de integração para as regras de negócio críticas (vinculação, envio, consulta de status) deve ser ≥ 80%.

## 10. Erros e Validações
- **400 Bad Request:** Payload inválido, CPF com formato inválido, tentativa de enviar documento para um tipo não vinculado ao colaborador.
- **404 Not Found:** `employeeId` ou `documentTypeId` não encontrado em uma URL.
- **409 Conflict:** Tentativa de criar um `DocumentType` com `name` duplicado ou um `Employee` com `documentCpf` já existente.
- **422 Unprocessable Entity:** CPF inválido (falha na validação do dígito verificador).

## 11. Critérios de Aceite
- [ ] CRUD completo de colaboradores funciona conforme especificado.
- [ ] CRUD completo de tipos de documento funciona conforme especificado.
- [ ] É possível vincular e desvincular múltiplos tipos a um colaborador em uma única requisição transacional.
- [ ] Registrar o envio de um documento altera o status da pendência de `pending` para `submitted`.
- [ ] A consulta de status de um colaborador reflete corretamente os documentos enviados e pendentes.
- [ ] A lista de pendências globais é paginada e pode ser filtrada por colaborador e tipo de documento.
- [ ] O projeto pode ser iniciado com um único comando (`docker-compose up`).
- [ ] A documentação da API (OpenAPI/Swagger) está disponível em ambiente de desenvolvimento.

## 12. Entregáveis e Execução
1.  **Código-fonte** da aplicação em um repositório Git.
2.  **`README.md`** detalhado contendo:
    - Requisitos para rodar o projeto.
    - Instruções de instalação de dependências.
    - Comandos para executar a aplicação (ex: `docker-compose up --build`).
    - Comandos para rodar testes, linter e formatador.
3.  **`docker-compose.yml`** configurado para subir a aplicação e o banco de dados.
4.  **Documentação da API** gerada automaticamente (via OpenAPI/Swagger).
5.  **Testes automatizados** cobrindo as principais regras de negócio.

## 13. Riscos e Mitigações
- **Risco:** Inconsistência de dados se operações em lote (vincular/desvincular) falharem no meio.
    - **Mitigação:** Utilizar transações de banco de dados para garantir a atomicidade dessas operações.
- **Risco:** Performance em listagens globais com grande volume de dados.
    - **Mitigação:** Garantir a criação de índices corretos nas colunas de FK (`employeeId`, `documentTypeId`) e nas colunas usadas para filtros e ordenação.