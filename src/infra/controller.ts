import { InternalServerError, ValidationError } from './errors';

type ErrorResponseProps = {
  status_code: number;
} & Error;

async function onErrorHandler(error: ErrorResponseProps) {
  if (error instanceof ValidationError) {
    return Response.json(error, {
      status: error.status_code,
    });
  }

  const publicErrorObject = new InternalServerError({
    statusCode: error.status_code,
    cause: error,
  });

  console.error(publicErrorObject);

  return Response.json(publicErrorObject, {
    status: publicErrorObject.status_code,
  });
}

export { onErrorHandler };
