import { onErrorHandler } from '@/infra/controller';
import { MethodNotAllowedError } from '@/infra/errors';
import { create } from '@/models/user';

export async function POST(request: Request) {
  const userInputValues = await request.json();
  try {
    const newUser = await create(userInputValues);
    return Response.json(newUser, {
      status: 201,
    });
  } catch (error) {
    return onErrorHandler(error);
  }
}

export async function GET() {
  return methodNotAllowedResponse();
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
