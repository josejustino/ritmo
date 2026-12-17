import { getNewClient } from '@/infra/database';
import { runner, RunnerOption } from 'node-pg-migrate';
import { join } from 'node:path';
import { Client } from 'pg';

const defaultMigrationOptions: Omit<RunnerOption, 'dbClient'> = {
  dir: join('src', 'infra', 'migrations'),
  direction: 'up',
  log: () => {},
  migrationsTable: 'pgmigrations',
};

async function runMigrations(dryRun: boolean) {
  let dbClient: Client;

  try {
    dbClient = await getNewClient();
    return await runner({ ...defaultMigrationOptions, dbClient, dryRun });
  } finally {
    await dbClient?.end();
  }
}

export { runMigrations };
