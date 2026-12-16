import { getNewClient } from '@/infra/database';
import { runner, RunnerOption } from 'node-pg-migrate';
import { join } from 'node:path';
import { InternalServerError, MethodNotAllowedError } from '@/infra/errors';
import { Client } from 'pg';

const defaultMigrationOptions: Omit<RunnerOption, 'dbClient'> = {
  dir: join('src', 'infra', 'migrations'),
  direction: 'up',
  verbose: true,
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

export async function GET() {
  try {
    const migrations = await runMigrations(true);
    return Response.json(migrations, { status: 200 });
  } catch (error) {
    const publicErrorObject = new InternalServerError({
      cause: error,
    });

    return new Response(JSON.stringify(publicErrorObject), {
      status: publicErrorObject.status_code,
    });
  }
}

export async function POST() {
  try {
    const migrations = await runMigrations(false);
    return Response.json(migrations, {
      status: migrations.length > 0 ? 201 : 200,
    });
  } catch (error) {
    const publicErrorObject = new InternalServerError({
      cause: error,
    });

    return new Response(JSON.stringify(publicErrorObject), {
      status: publicErrorObject.status_code,
    });
  }
}

export async function PUT() {
  return methodNotAllowedResponse();
}

export async function PATCH() {
  return methodNotAllowedResponse();
}

export async function DELETE() {
  return methodNotAllowedResponse();
}

export async function HEAD() {
  return methodNotAllowedResponse();
}

async function methodNotAllowedResponse() {
  const methodNotAllowedObject = new MethodNotAllowedError();
  return Response.json(methodNotAllowedObject, {
    status: methodNotAllowedObject.status_code,
  });
}
