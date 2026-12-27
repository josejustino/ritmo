import { InternalServerError, ValidationError, NotFoundError } from './errors';

type ErrorResponseProps = {
  status_code: number;
} & Error;

async function onErrorHandler(error: ErrorResponseProps) {
  if (error instanceof SyntaxError) {
    return Response.json(
      {
        name: 'ValidationError',
        message: 'O corpo da requisição (JSON) está vazio ou malformado.',
        action: 'Envie um JSON válido no corpo da requisição.',
        status_code: 400,
      },
      { status: 400 },
    );
  }

  if (error instanceof ValidationError || error instanceof NotFoundError) {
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
