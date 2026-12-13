// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  Router,
  type ErrorRequestHandler,
  type NextFunction,
  type Request,
  type Response,
} from 'express';

import type { OrderQueryServicePort } from '../../../../application/orders/OrderQueryServicePort';
import {
  DomainError,
  InvalidCursorError,
  InvalidOrderError,
  ValidationError,
} from '../../../../domain/orders/errors';
import type { OrderPageQuery } from '../../../../domain/orders/OrderPageRepository';

const LIST_ORDERS_PATH = '/orders';
const MIN_PAGE_LIMIT = 1;
const MAX_PAGE_LIMIT = 100;

const CLIENT_QUERY_ERROR_CODES = new Set([
  'VALIDATION_ERROR',
  'INVALID_ORDER',
  'INVALID_QUERY',
  'INVALID_LIMIT',
  'INVALID_PAGE_LIMIT',
  'INVALID_QUERY_PARAMETER',
]);

/**
 * Adaptador de entrada del listado paginado. Valida la query HTTP y delega
 * la consulta al puerto de aplicación inyectado por constructor.
 */
export function createOrderQueryRouter(
  orderQueryService: OrderQueryServicePort,
): Router {
  throw new Error('TODO(reto): createOrderQueryRouter');
}

async function listOrders(
  orderQueryService: OrderQueryServicePort,
  request: Request,
  response: Response,
): Promise<void> {
  const query = buildOrderPageQuery(request);
  const page = await orderQueryService.list(query);

  response.status(200).json(page);
}

function buildOrderPageQuery(request: Request): OrderPageQuery {
  const limit = parseLimit(request.query.limit);
  const cursor = parseCursor(request.query.cursor);

  return {
    ...(limit === undefined ? {} : { limit }),
    ...(cursor === undefined ? {} : { cursor }),
  };
}

function parseLimit(rawValue: unknown): number | undefined {
  if (rawValue === undefined) {
    return undefined;
  }

  if (typeof rawValue !== 'string' || !/^[0-9]+$/.test(rawValue)) {
    throwInvalidLimit();
  }

  const limit = Number(rawValue);

  if (
    !Number.isSafeInteger(limit) ||
    limit < MIN_PAGE_LIMIT ||
    limit > MAX_PAGE_LIMIT
  ) {
    throwInvalidLimit();
  }

  return limit;
}

function throwInvalidLimit(): never {
  throw new ValidationError(
    'El parámetro limit debe ser un entero entre 1 y 100.',
    {
      parameter: 'limit',
      minimum: MIN_PAGE_LIMIT,
      maximum: MAX_PAGE_LIMIT,
    },
  );
}

function parseCursor(rawValue: unknown): string | undefined {
  if (rawValue === undefined) {
    return undefined;
  }

  if (typeof rawValue !== 'string' || rawValue.trim() === '') {
    throw new InvalidCursorError(
      'El parámetro cursor debe ser un valor opaco no vacío.',
      { parameter: 'cursor' },
    );
  }

  return rawValue;
}

const orderQueryErrorHandler: ErrorRequestHandler = (
  error: unknown,
  _request: Request,
  response: Response,
  next: NextFunction,
): void => {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (isInvalidCursorFailure(error)) {
    sendError(
      response,
      400,
      readErrorCode(error) ?? 'INVALID_CURSOR',
      readErrorMessage(error) ?? 'El cursor de paginación no es válido.',
    );
    return;
  }

  if (isClientQueryFailure(error)) {
    sendError(
      response,
      400,
      readErrorCode(error) ?? 'INVALID_QUERY',
      readErrorMessage(error) ?? 'Los parámetros de consulta no son válidos.',
    );
    return;
  }

  sendError(
    response,
    500,
    'INTERNAL_ERROR',
    'No fue posible consultar las órdenes.',
  );
};

function isInvalidCursorFailure(error: unknown): boolean {
  if (error instanceof InvalidCursorError) {
    return true;
  }

  const code = readErrorCode(error);

  if (code === 'INVALID_CURSOR' || code === 'INVALID_ORDER_CURSOR') {
    return true;
  }

  return (
    error instanceof Error &&
    (error.name === 'InvalidCursorError' ||
      error.name === 'InvalidOrderCursorError')
  );
}

function isClientQueryFailure(error: unknown): boolean {
  if (error instanceof ValidationError || error instanceof InvalidOrderError) {
    return true;
  }

  const code = readErrorCode(error);

  if (code !== undefined && CLIENT_QUERY_ERROR_CODES.has(code)) {
    return true;
  }

  if (error instanceof DomainError) {
    return false;
  }

  return (
    error instanceof Error &&
    (error.name === 'ValidationError' ||
      error.name === 'InvalidOrderError' ||
      error.name === 'OrderQueryValidationError')
  );
}

function readErrorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }

  const code = (error as { code?: unknown }).code;

  return typeof code === 'string' && code.trim() !== '' ? code : undefined;
}

function readErrorMessage(error: unknown): string | undefined {
  if (!(error instanceof Error)) {
    return undefined;
  }

  return error.message.trim() === '' ? undefined : error.message;
}

function sendError(
  response: Response,
  status: number,
  code: string,
  message: string,
): void {
  response.status(status).json({ code, message });
}

export const createOrdersQueryRouter = createOrderQueryRouter;

export default createOrderQueryRouter;