import { onErrorHandler } from '@/infra/controller';
import { MethodNotAllowedError } from '@/infra/errors';
import { findOneByUsername, update, UserInputValuesProps } from '@/models/user';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> },
) {
  const { username } = await params;

  try {
    const userFound = await findOneByUsername(username);

    return Response.json(userFound, { status: 200 });
  } catch (error) {
    return onErrorHandler(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ username: string }> },
) {
  try {
    const { username } = await params;
    const userInputValues = await request.json();

    const updatedUser = await update(username, userInputValues);

    return Response.json(updatedUser, {
      status: 200,
    });
  } catch (error) {
    return onErrorHandler(error);
  }
}

export async function POST() {
  return methodNotAllowedResponse();
}

export async function PUT() {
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
