import pgPromise, { type IInitOptions } from 'pg-promise';
import { logger } from './logger.js';

export interface Queryable {
  one<T = unknown>(query: string, values?: unknown): Promise<T>;
  oneOrNone<T = unknown>(query: string, values?: unknown): Promise<T | null>;
  manyOrNone<T = unknown>(query: string, values?: unknown): Promise<T[]>;
  none(query: string, values?: unknown): Promise<void>;
  tx<T>(fn: (tx: Queryable) => Promise<T>): Promise<T>;
}

export type Db = Queryable;

const initOptions: IInitOptions<unknown> = {
  capSQL: true
};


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
    // pg-promise factory has imperfect typings for nested call; safe in practice
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unnecessary-type-assertion
    return (pgPromise(initOptions)({
      connectionString: cfg.databaseUrl,
      ssl: cfg.ssl
    }) as unknown as Queryable);
  }
  if (!cfg.host || !cfg.database || !cfg.user) {
    logger.warn({
      event: 'db_missing_env',
      message: 'DB connection env incomplete. Set DATABASE_URL or DB_HOST/DB_NAME/DB_USER.'
    });
  }
  // pg-promise factory has imperfect typings for nested call; safe in practice
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unnecessary-type-assertion
  return (pgPromise(initOptions)({
    host: cfg.host,
    port: cfg.port ?? 5432,
    database: cfg.database,
    user: cfg.user,
    password: cfg.password,
    ssl: cfg.ssl
  }) as unknown as Queryable);
}

export const db = createDb();

export async function healthCheckDb(): Promise<boolean> {
  try {
    await db.one<{ ok: number }>('SELECT 1 AS ok');
    logger.info({ event: 'db_health_ok' });
    return true;
  } catch (err) {
    logger.error({ event: 'db_health_error', message: (err as Error).message });
    return false;
  }
}
