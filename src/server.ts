import dotenv from 'dotenv';
import app from './app.js';
import { buildLogger, type LogLevel } from './infra/logging/logger.js';

dotenv.config();

const portEnv = process.env.PORT;
const levelEnv = (process.env.LOG_LEVEL || 'info') as LogLevel;
const port = typeof portEnv === 'string' ? Number(portEnv) : 3000;
const logger = buildLogger(levelEnv);

app.listen(port, () => {
  logger.info({ event: 'server_started', port });
});

