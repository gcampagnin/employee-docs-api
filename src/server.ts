import dotenv from 'dotenv';
import { createApp } from './app.js';
import { buildContainer } from './http/container.js';
import { logger } from './infra/logger.js';
import { healthCheckDb } from './infra/db.js';

dotenv.config();

const portEnv = process.env.PORT;
const port = typeof portEnv === 'string' ? Number(portEnv) : 3000;

const container = buildContainer();
const app = createApp({
  employeeService: container.services.employeeService,
  documentTypeService: container.services.documentTypeService,
  requirementService: container.services.requirementService,
  documentService: container.services.documentService
});

app.listen(port, () => {
  logger.info({ event: 'server_started', port });
  void healthCheckDb();
});

process.on('unhandledRejection', (reason, _promise) => {
  logger.error({ event: 'unhandled_rejection', reason: (reason as Error)?.message });
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  logger.error({ event: 'uncaught_exception', message: error.message });
  process.exit(1);
});
