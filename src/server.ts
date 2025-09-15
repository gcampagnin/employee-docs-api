import dotenv from 'dotenv';
import app from './app.js';
import { logger } from './infra/logger.js';
import { healthCheckDb } from './infra/db.js';

dotenv.config();

const portEnv = process.env.PORT;
const port = typeof portEnv === 'string' ? Number(portEnv) : 3000;

app.listen(port, () => {
  logger.info({ event: 'server_started', port });
  // Fire-and-forget DB health check on boot
  void healthCheckDb();
});

process.on('unhandledRejection', (reason, _promise) => {
  logger.error({ event: 'unhandled_rejection', reason: (reason as Error)?.message });
  // Exit to allow container/orchestrator to restart
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  logger.error({ event: 'uncaught_exception', message: error.message });
  process.exit(1);
});
