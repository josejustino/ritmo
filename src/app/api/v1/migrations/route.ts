import { InternalServerError, MethodNotAllowedError } from '@/infra/errors';
import { runMigrations } from '@/models/migrator';

export async function GET() {
  try {
    const migrations = await runMigrations(true);
    return Response.json(migrations, { status: 200 });
  } catch (error) {
    const publicErrorObject = new InternalServerError({
      cause: error,
    });

    return Response.json(publicErrorObject, {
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

    return Response.json(publicErrorObject, {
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
