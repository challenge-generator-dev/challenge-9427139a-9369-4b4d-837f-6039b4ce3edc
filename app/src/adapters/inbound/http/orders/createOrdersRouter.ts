// TODO(reto): archivo stubbeado; implementa los cuerpos.
import express, { NextFunction, Request, RequestHandler, Response, Router } from 'express';
import { OrderServicePort } from '../../../../application/orders/OrderServicePort';
import { Order, OrderResponse } from '../../../../domain/orders/Order';
import {
  CreateOrderInput,
  OrderItemInput,
  UpdateOrderInput,
} from '../../../../domain/orders/OrderInput';
import {
  InvalidOrderError,
  OrderAlreadyExistsError,
  OrderConflictError,
  OrderNotFoundError,
  ValidationError,
} from '../../../../domain/orders/errors';

const CREATE_PATHS = ['/', '/orders'];
const ITEM_PATHS = ['/:orderId', '/orders/:orderId'];

export function createOrdersRouter(service: OrderServicePort): Router {
  throw new Error('TODO(reto): createOrdersRouter');
}

function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<void>,
): RequestHandler {
  return (req, res, next) => {
    handler(req, res, next).catch(next);
  };
}

function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (res.headersSent) {
    return;
  }

  if (isJsonSyntaxError(error)) {
    res.status(400).json({
      code: 'INVALID_JSON',
      message: 'El cuerpo de la solicitud no es un JSON válido.',
    });
    return;
  }

  if (error instanceof OrderNotFoundError) {
    res.status(404).json({ code: error.code, message: error.message });
    return;
  }

  if (error instanceof OrderConflictError || error instanceof OrderAlreadyExistsError) {
    res.status(409).json({ code: error.code, message: error.message });
    return;
  }

  if (error instanceof ValidationError || error instanceof InvalidOrderError) {
    res.status(400).json({ code: error.code, message: error.message });
    return;
  }

  res.status(500).json({
    code: 'INTERNAL_ERROR',
    message: 'Ocurrió un error interno. Inténtalo de nuevo más tarde.',
  });
}

function parseCreateOrderInput(body: unknown): CreateOrderInput {
  const source = requireBody(body);
  return {
    customerId: requireText(source.customerId, 'customerId'),
    items: parseItems(source.items),
  };
}

function parseUpdateOrderInput(body: unknown): UpdateOrderInput {
  const source = requireBody(body);
  return {
    customerId: requireText(source.customerId, 'customerId'),
    status: requireText(source.status, 'status'),
    items: parseItems(source.items),
  };
}

function requireBody(body: unknown): Record<string, unknown> {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new ValidationError('El cuerpo de la solicitud debe ser un objeto JSON.');
  }
  return body as Record<string, unknown>;
}

function parseItems(value: unknown): OrderItemInput[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new ValidationError('La orden debe incluir al menos un item.');
  }

  return value.map((item, index) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      throw new ValidationError(`El item ${index + 1} no es válido.`);
    }

    const candidate = item as Record<string, unknown>;
    const productId = requireText(candidate.productId, `items[${index}].productId`);
    const quantity = candidate.quantity;
    const unitPrice = candidate.unitPrice;

    if (typeof quantity !== 'number' || !Number.isFinite(quantity)) {
      throw new ValidationError(`La cantidad del item ${index + 1} debe ser numérica.`);
    }
    if (typeof unitPrice !== 'number' || !Number.isFinite(unitPrice)) {
      throw new ValidationError(
        `El precio unitario del item ${index + 1} debe ser numérico.`,
      );
    }

    return { productId, quantity, unitPrice };
  });
}

function requireText(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ValidationError(`El campo ${field} es obligatorio.`);
  }
  return value.trim();
}

function toOrderResponse(order: Order | OrderResponse): OrderResponse {
  if (order instanceof Order) {
    return order.toSnapshot();
  }
  if (order && typeof (order as Order).toSnapshot === 'function') {
    return (order as Order).toSnapshot();
  }
  return order as OrderResponse;
}

function isJsonSyntaxError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const candidate = error as { type?: unknown; status?: unknown };
  return (
    candidate.type === 'entity.parse.failed' ||
    (error instanceof SyntaxError && candidate.status === 400)
  );
}