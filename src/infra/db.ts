import pgPromise, { type IDatabase, type IInitOptions } from 'pg-promise';
import { logger } from './logger.js';

export type Db = IDatabase<unknown>;

const initOptions: IInitOptions<unknown> = {
  capSQL: true
};

const pgp = pgPromise(initOptions);

type ConnectionEnv = {
  databaseUrl?: string;
  host?: string;
  port?: number;
  database?: string;
  user?: string;
  password?: string;
  ssl?: boolean;
};

function readConnectionEnv(): ConnectionEnv {
  const env: ConnectionEnv = {};
  if (process.env.DATABASE_URL) env.databaseUrl = process.env.DATABASE_URL;
  env.ssl = String(process.env.DB_SSL || '').toLowerCase() === 'true';
  if (process.env.DB_HOST) env.host = process.env.DB_HOST;
  if (typeof process.env.DB_PORT === 'string') env.port = Number(process.env.DB_PORT);
  if (process.env.DB_NAME) env.database = process.env.DB_NAME;
  if (process.env.DB_USER) env.user = process.env.DB_USER;
  if (process.env.DB_PASSWORD) env.password = process.env.DB_PASSWORD;
  return env;
}

function createDb(): Db {
  const cfg = readConnectionEnv();
  if (cfg.databaseUrl) {
    logger.info({ event: 'db_connect_using_url' });
    return pgp({ connectionString: cfg.databaseUrl, ssl: cfg.ssl });
  }
  if (!cfg.host || !cfg.database || !cfg.user) {
    logger.warn({
      event: 'db_missing_env',
      message: 'DB connection env incomplete. Set DATABASE_URL or DB_HOST/DB_NAME/DB_USER.'
    });
  }
  return pgp({
    host: cfg.host,
    port: cfg.port ?? 5432,
    database: cfg.database,
    user: cfg.user,
    password: cfg.password,
    ssl: cfg.ssl
  });
}

export const db = createDb();

export async function healthCheckDb(): Promise<boolean> {
  try {
    await db.one('SELECT 1 AS ok');
    logger.info({ event: 'db_health_ok' });
    return true;
  } catch (err) {
    logger.error({ event: 'db_health_error', message: (err as Error).message });
    return false;
  }
}
