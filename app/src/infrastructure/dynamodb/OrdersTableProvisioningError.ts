/**
 * Códigos estables para que el arranque local y las pruebas puedan distinguir
 * un nombre inválido, un fallo de creación y una espera agotada sin inspeccionar
 * mensajes del SDK.
 */
export type OrdersTableProvisioningErrorCode =
  | 'ORDERS_TABLE_NAME_INVALID'
  | 'ORDERS_TABLE_CREATION_FAILED'
  | 'ORDERS_TABLE_WAIT_TIMEOUT'
  | 'ORDERS_TABLE_NOT_ACTIVE'
  | 'ORDERS_TABLE_PROVISIONING_FAILED';

export interface OrdersTableProvisioningErrorOptions {
  readonly code?: OrdersTableProvisioningErrorCode;
  readonly tableName?: string;
  readonly cause?: unknown;
  readonly retryable?: boolean;
  readonly details?: Readonly<Record<string, unknown>>;
}

/**
 * Error de infraestructura para el aprovisionamiento local de la tabla.
 * No pertenece al dominio de órdenes: nunca debe traducirse a una respuesta
 * HTTP de negocio ni filtrarse con detalles del SDK en producción.
 */
export class OrdersTableProvisioningError extends Error {
  public readonly code: OrdersTableProvisioningErrorCode;
  public readonly tableName?: string;
  public readonly retryable: boolean;
  public readonly details?: Readonly<Record<string, unknown>>;
  public readonly cause?: unknown;

  constructor(message: string, options: OrdersTableProvisioningErrorOptions = {}) {
    super(message);
    this.name = 'OrdersTableProvisioningError';
    this.code = options.code ?? 'ORDERS_TABLE_PROVISIONING_FAILED';
    this.tableName = options.tableName;
    this.retryable = options.retryable ?? false;
    this.details = options.details;
    this.cause = options.cause;

    Object.setPrototypeOf(this, new.target.prototype);
    if (typeof Error.captureStackTrace === 'function') {
      Error.captureStackTrace(this, new.target);
    }
  }

  public static invalidTableName(tableName: string, cause?: unknown): OrdersTableProvisioningError {
    return new OrdersTableProvisioningError(
      `El nombre de tabla "${tableName}" no cumple las reglas de DynamoDB.`,
      {
        code: 'ORDERS_TABLE_NAME_INVALID',
        tableName,
        cause,
        retryable: false,
      },
    );
  }

  public static creationFailed(
    tableName: string,
    cause?: unknown,
  ): OrdersTableProvisioningError {
    return new OrdersTableProvisioningError(
      `No fue posible crear la tabla de órdenes "${tableName}".`,
      {
        code: 'ORDERS_TABLE_CREATION_FAILED',
        tableName,
        cause,
        retryable: true,
      },
    );
  }

  public static waitTimeout(
    tableName: string,
    timeoutMs: number,
    lastStatus?: string | null,
  ): OrdersTableProvisioningError {
    return new OrdersTableProvisioningError(
      `La tabla "${tableName}" no alcanzó el estado ACTIVE en ${timeoutMs} ms.`,
      {
        code: 'ORDERS_TABLE_WAIT_TIMEOUT',
        tableName,
        retryable: true,
        details: { timeoutMs, lastStatus: lastStatus ?? null },
      },
    );
  }

  public static notActive(
    tableName: string,
    status?: string | null,
  ): OrdersTableProvisioningError {
    return new OrdersTableProvisioningError(
      `La tabla "${tableName}" existe pero no está disponible para operar.`,
      {
        code: 'ORDERS_TABLE_NOT_ACTIVE',
        tableName,
        retryable: true,
        details: { status: status ?? null },
      },
    );
  }

  public toJSON(): Readonly<Record<string, unknown>> {
    return Object.freeze({
      name: this.name,
      code: this.code,
      message: this.message,
      tableName: this.tableName ?? null,
      retryable: this.retryable,
      details: this.details ?? null,
    });
  }
}