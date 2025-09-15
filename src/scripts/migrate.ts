import { readdirSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { db, type Queryable } from '../infra/db.js';
import { logger } from '../infra/logger.js';

export type Migration = {
  id: string; // e.g., '0001'
  name: string; // e.g., 'init'
  up: (tx: Queryable) => Promise<void>;
  down: (tx: Queryable) => Promise<void>;
};

async function ensureMigrationsTable(): Promise<void> {
  await db.none(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
       id TEXT PRIMARY KEY,
       name TEXT NOT NULL,
       applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     )`
  );
}

function migrationsDirDist(): string {
  // eslint-disable-next-line @typescript-eslint/naming-convention
  const __filename = fileURLToPath(import.meta.url);
  // eslint-disable-next-line @typescript-eslint/naming-convention
  const __dirname = dirname(__filename);
  // compiled migrations live at dist/migrations relative to dist/scripts
  return join(__dirname, '..', 'migrations');
}

async function loadMigrations(): Promise<Migration[]> {
  const dir = migrationsDirDist();
  const files = readdirSync(dir)
    .filter((f) => f.endsWith('.js'))
    .sort();
  const list: Migration[] = [];
  for (const f of files) {
    const modUrl = pathToFileURL(join(dir, f)).href;
    const modU = (await import(modUrl)) as unknown;
    const mig = (modU as { default: Migration }).default;
    if (!mig || typeof mig.id !== 'string' || typeof mig.up !== 'function') {
      throw new Error(`Invalid migration module: ${f}`);
    }
    list.push(mig);
  }
  // sort by id lexicographically which matches zero-padded numeric order
  list.sort((a, b) => a.id.localeCompare(b.id));
  return list;
}

async function appliedMigrationIds(): Promise<Set<string>> {
  const rows = await db.manyOrNone<{ id: string }>(
    'SELECT id FROM schema_migrations ORDER BY id ASC'
  );
  return new Set(rows.map((r: { id: string }) => r.id));
}

async function migrateUp(): Promise<void> {
  await ensureMigrationsTable();
  const migrations = await loadMigrations();
  const applied = await appliedMigrationIds();
  for (const m of migrations) {
    if (applied.has(m.id)) continue;
    logger.info({ event: 'migration_up_start', id: m.id, name: m.name });
    // run each migration in its own transaction
    await db.tx(async (tx: Queryable) => {
      await m.up(tx);
      await tx.none('INSERT INTO schema_migrations(id, name) VALUES($1, $2)', [m.id, m.name]);
    });
    logger.info({ event: 'migration_up_done', id: m.id, name: m.name });
  }
}

async function migrateDown(): Promise<void> {
  await ensureMigrationsTable();
  const migrations = await loadMigrations();
  const appliedRows = await db.manyOrNone<{ id: string }>(
    'SELECT id FROM schema_migrations ORDER BY id DESC'
  );
  if (appliedRows.length === 0) {
    logger.info({ event: 'migration_down_none' });
    return;
  }
  const lastRow = appliedRows[0];
  if (!lastRow) {
    logger.info({ event: 'migration_down_none' });
    return;
  }
  const lastId = lastRow.id;
  const m = migrations.find((x) => x.id === lastId);
  if (!m) {
    throw new Error(`Last applied migration not found in code: ${lastId}`);
  }
  logger.info({ event: 'migration_down_start', id: m.id, name: m.name });
  await db.tx(async (tx: Queryable) => {
    await m.down(tx);
    await tx.none('DELETE FROM schema_migrations WHERE id = $1', [m.id]);
  });
  logger.info({ event: 'migration_down_done', id: m.id, name: m.name });
}

async function main(): Promise<void> {
  const cmd = process.argv[2] || 'up';
  if (cmd !== 'up' && cmd !== 'down') {
    logger.error({ event: 'migration_invalid_command', cmd });
    process.exit(1);
  }
  try {
    if (cmd === 'up') await migrateUp();
    else await migrateDown();
  } catch (err) {
    logger.error({ event: 'migration_error', message: (err as Error).message });
    process.exit(1);
  }
}

// Execute only when run directly
if (basename(fileURLToPath(import.meta.url)).includes('migrate')) {
  // eslint-disable-next-line @typescript-eslint/no-floating-promises
  main();
}
