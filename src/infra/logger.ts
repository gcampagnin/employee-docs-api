import { createLogger, format, transports, type Logger } from 'winston';

export type LogLevel = 'error' | 'warn' | 'info' | 'http' | 'verbose' | 'debug' | 'silly';

const level: LogLevel = (process.env.LOG_LEVEL as LogLevel) || 'info';

export const logger: Logger = createLogger({
  level,
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    // Ensure JSON, avoid sensitive data elsewhere in codebase
    format.json()
  ),
  defaultMeta: { service: 'employee-docs-api' },
  transports: [new transports.Console()]
});

