export type DomainErrorDetails = Readonly<Record<string, unknown>>;

export interface DomainErrorOptions {
  readonly details?: DomainErrorDetails;
  readonly cause?: unknown;
}

export class DomainError extends Error {
  public readonly code: string;
  public readonly details?: DomainErrorDetails;
  public readonly cause?: unknown;

  constructor(
    code: string,
    message: string,
    options: DomainErrorOptions = {},
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = new.target.name;
    this.code = code;

    if (options.details !== undefined) {
      this.details = Object.freeze({ ...options.details });
    }
    if (options.cause !== undefined) {
      this.cause = options.cause;
    }

    if (typeof Error.captureStackTrace === 'function') {
      Error.captureStackTrace(this, new.target);
    }
  }

  public toJSON(): {
    name: string;
    code: string;
    message: string;
    details?: DomainErrorDetails;
  } {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      ...(this.details !== undefined ? { details: this.details } : {}),
    };
  }
}

export class ValidationError extends DomainError {
  constructor(message = 'La solicitud no es válida.', details?: DomainErrorDetails) {
    super('VALIDATION_ERROR', message, { details });
  }
}

export class InvalidOrderError extends DomainError {
  constructor(message = 'La orden no cumple las reglas del dominio.', details?: DomainErrorDetails) {
    super('INVALID_ORDER', message, { details });
  }
}

export class OrderNotFoundError extends DomainError {
  public readonly orderId: string;

  constructor(orderId: string, message?: string) {
    super('ORDER_NOT_FOUND', message ?? `No existe una orden con orderId "${orderId}".`, {
      details: { orderId },
    });
    this.orderId = orderId;
  }
}

export class OrderAlreadyExistsError extends DomainError {
  public readonly orderId: string;

  constructor(orderId: string, message?: string) {
    super('ORDER_ALREADY_EXISTS', message ?? `La orden "${orderId}" ya existe.`, {
      details: { orderId },
    });
    this.orderId = orderId;
  }
}

export class OrderConflictError extends DomainError {
  constructor(
    message = 'La orden fue modificada o eliminada por otra operación.',
    details?: DomainErrorDetails,
    cause?: unknown,
  ) {
    super('ORDER_CONFLICT', message, { details, cause });
  }
}

export class InvalidOrderStatusTransitionError extends DomainError {
  public readonly currentStatus: string;
  public readonly nextStatus: string;

  constructor(currentStatus: string, nextStatus: string) {
    super(
      'INVALID_ORDER_STATUS_TRANSITION',
      `No se puede cambiar el estado de la orden de "${currentStatus}" a "${nextStatus}".`,
      { details: { currentStatus, nextStatus } },
    );
    this.currentStatus = currentStatus;
    this.nextStatus = nextStatus;
  }
}

export class InvalidCursorError extends DomainError {
  constructor(
    message = 'El cursor de paginación no es válido o ha expirado.',
    details?: DomainErrorDetails,
    cause?: unknown,
  ) {
    super('INVALID_CURSOR', message, { details, cause });
  }
}

export class OrderPersistenceError extends DomainError {
  constructor(
    message = 'No fue posible completar la operación de persistencia de la orden.',
    options: DomainErrorOptions = {},
  ) {
    super('ORDER_PERSISTENCE_ERROR', message, options);
  }
}

export { InvalidOrderError as OrderValidationError };
export { InvalidOrderError as OrderInvariantError };
export { OrderConflictError as ConcurrentOrderModificationError };