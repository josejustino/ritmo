type ErrorProps = {
  cause?: unknown;
  message?: string;
  statusCode?: number;
  action?: string;
};

export class InternalServerError extends Error {
  readonly action: string;
  readonly status_code: number;

  constructor({ cause, statusCode }: ErrorProps) {
    super('Um erro interno não esperado aconteceu.', {
      cause,
    });
    this.name = 'InternalServerError';
    this.action = 'Entre em contato com o suporte.';
    this.status_code = statusCode || 500;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.status_code,
    };
  }
}

export class ServiceError extends Error {
  readonly action: string;
  readonly status_code: number;

  constructor({ cause, message }: ErrorProps) {
    super(message || 'Serviço indisponível no momento.', {
      cause,
    });
    this.name = 'ServiceError';
    this.action = 'Verifique se o serviço está disponível.';
    this.status_code = 503;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.status_code,
    };
  }
}

export class ValidationError extends Error {
  readonly action: string;
  readonly status_code: number;

  constructor({ cause, message, action }: ErrorProps) {
    super(message || 'Um erro de validação ocorreu.', {
      cause,
    });
    this.name = 'ValidationError';
    this.action = action || 'Ajuste os dados enviados e tente novamente.';
    this.status_code = 400;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.status_code,
    };
  }
}

export class NotFoundError extends Error {
  readonly action: string;
  readonly status_code: number;

  constructor({ cause, message, action }: ErrorProps) {
    super(message || 'Não foi possível encontrar este recurso no sistema.', {
      cause,
    });
    this.name = 'NotFoundError';
    this.action =
      action || 'Verifique se os parâmetros enviados na consulta estão certos.';
    this.status_code = 404;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.status_code,
    };
  }
}

export class MethodNotAllowedError extends Error {
  readonly action: string;
  readonly status_code: number;

  constructor() {
    super('Método não permitido para este endpoint.');
    this.name = 'MethodNotAllowedError';
    this.action =
      'Verifique se o método HTTP enviado é válido para este endpoint.';
    this.status_code = 405;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.status_code,
    };
  }
}
