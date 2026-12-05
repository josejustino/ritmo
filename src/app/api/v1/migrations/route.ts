import { getNewClient } from '@/infra/database';
import { runner, RunnerOption } from 'node-pg-migrate';
import { join } from 'node:path';

const defaultMigrationOptions: Omit<RunnerOption, 'dbClient'> = {
  dir: join('src', 'infra', 'migrations'),
  direction: 'up',
  verbose: true,
  migrationsTable: 'pgmigrations',
};

async function runMigrations(dryRun: boolean) {
  const dbClient = await getNewClient();

  try {
    return await runner({ ...defaultMigrationOptions, dbClient, dryRun });
  } catch (error) {
    console.error(error);
  } finally {
    await dbClient.end();
  }
}

export async function GET() {
  const migrations = await runMigrations(true);
  return Response.json(migrations, { status: 200 });
}

export async function POST() {
  const migrations = await runMigrations(false);
  return Response.json(migrations, { status: 201 });
}
