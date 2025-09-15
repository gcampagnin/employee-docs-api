import express, { type Application, type Request, type Response } from 'express';
import { errorHandler, notFoundHandler } from './middlewares/error-handler.js';
import { auth } from './middlewares/auth.js';
import { buildContainer } from './http/container.js';
import { buildEmployeesRouter } from './http/employees-routes.js';
import { buildDocumentTypesRouter } from './http/document-types-routes.js';
import { buildRequirementsRouter } from './http/requirements-routes.js';
import { buildDocumentsRouter } from './http/documents-routes.js';
import { buildPendingRouter } from './http/pending-routes.js';
import { mountOpenApi } from './docs/openapi.js';
import type {
  DocumentServicePort,
  DocumentTypeServicePort,
  EmployeeServicePort,
  RequirementServicePort
} from './http/ports.js';

export type AppServices = {
  employeeService: EmployeeServicePort;
  documentTypeService: DocumentTypeServicePort;
  requirementService: RequirementServicePort;
  documentService: DocumentServicePort;
};

export function createApp(services: AppServices): Application {
  const app: Application = express();

  app.use(express.json());

  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok' });
  });

  // OpenAPI docs (always available in dev; safe in other envs as static routes)
  mountOpenApi(app);

  // Employees + nested operations
  app.use('/employees', auth());
  app.use('/employees', buildEmployeesRouter({ employeeService: services.employeeService }));
  app.use('/employees', buildRequirementsRouter({ requirementService: services.requirementService }));
  app.use('/employees', buildDocumentsRouter({ documentService: services.documentService }));

  // Document types
  app.use('/document-types', auth());
  app.use('/document-types', buildDocumentTypesRouter({ documentTypeService: services.documentTypeService }));

  // Global pending
  app.use('/pending-documents', auth());
  app.use('/pending-documents', buildPendingRouter({ requirementService: services.requirementService }));

  // 404 fallback and centralized error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

// Default app with real container (production)
const realContainer = buildContainer();
const app: Application = createApp({
  employeeService: realContainer.services.employeeService,
  documentTypeService: realContainer.services.documentTypeService,
  requirementService: realContainer.services.requirementService,
  documentService: realContainer.services.documentService
});

export default app;
