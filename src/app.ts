import express, { type Application, type Request, type Response } from 'express';
import { errorHandler, notFoundHandler } from './middlewares/error-handler.js';
import { buildContainer } from './http/container.js';
import { buildEmployeesRouter } from './http/employees-routes.js';
import { buildDocumentTypesRouter } from './http/document-types-routes.js';
import { buildRequirementsRouter } from './http/requirements-routes.js';
import { buildDocumentsRouter } from './http/documents-routes.js';
import { buildPendingRouter } from './http/pending-routes.js';
import { mountOpenApi } from './docs/openapi.js';

const app: Application = express();

app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

// OpenAPI docs (always available in dev; safe in other envs as static routes)
mountOpenApi(app);

// DI container
const container = buildContainer();

// Employees + nested operations
app.use('/employees', buildEmployeesRouter({ employeeService: container.services.employeeService }));
app.use('/employees', buildRequirementsRouter({ requirementService: container.services.requirementService }));
app.use('/employees', buildDocumentsRouter({ documentService: container.services.documentService }));

// Document types
app.use('/document-types', buildDocumentTypesRouter({ documentTypeService: container.services.documentTypeService }));

// Global pending
app.use('/pending-documents', buildPendingRouter({ requirementService: container.services.requirementService }));

// 404 fallback and centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
