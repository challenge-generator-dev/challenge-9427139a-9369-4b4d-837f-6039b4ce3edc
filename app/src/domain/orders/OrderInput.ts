import { InvalidOrderError } from './errors';

export interface OrderItemInput {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface CreateOrderInput {
  customerId: string;
  items: OrderItemInput[];
}

export interface UpdateOrderInput {
  customerId: string;
  status: string;
  items: OrderItemInput[];
}

export type OrderItem = OrderItemInput;
export type OrderInput = CreateOrderInput;
export type CreateOrderRequest = CreateOrderInput;
export type UpdateOrderRequest = UpdateOrderInput;

export const DEFAULT_ORDER_STATUS = 'PENDING';
export const MAX_ORDER_ITEMS = 100;
export const MAX_ORDER_QUANTITY = 1_000_000;

export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type KnownOrderStatus = (typeof ORDER_STATUSES)[number];

const CONTROL_CHARACTERS = /[\u0000-\u001F\u007F]/;
const STATUS_PATTERN = /^[A-Za-z][A-Za-z0-9_-]{0,39}$/;

function invalid(field: string, message: string): never {
  throw new InvalidOrderError(message, { field });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function normalizeIdentifier(
  value: unknown,
  field: string,
  maxLength = 128,
): string {
  if (typeof value !== 'string') {
    return invalid(field, `El campo ${field} debe ser una cadena no vacía.`);
  }

  const normalized = value.trim();
  if (normalized === '') {
    return invalid(field, `El campo ${field} no puede estar vacío.`);
  }
  if (normalized.length > maxLength) {
    return invalid(field, `El campo ${field} no puede superar ${maxLength} caracteres.`);
  }
  if (CONTROL_CHARACTERS.test(normalized)) {
    return invalid(field, `El campo ${field} contiene caracteres de control.`);
  }
  return normalized;
}

export function normalizeOrderStatus(value: unknown): string {
  if (typeof value !== 'string') {
    return invalid('status', 'El estado de la orden debe ser una cadena no vacía.');
  }

  const status = value.trim();
  if (!STATUS_PATTERN.test(status)) {
    return invalid(
      'status',
      'El estado debe comenzar con una letra y contener solo letras, números, guiones o guiones bajos.',
    );
  }
  return status;
}

function normalizeQuantity(value: unknown, index: number): number {
  if (
    typeof value !== 'number' ||
    !Number.isSafeInteger(value) ||
    value <= 0 ||
    value > MAX_ORDER_QUANTITY
  ) {
    throw new InvalidOrderError(
      `La cantidad del ítem ${index + 1} debe ser un entero entre 1 y ${MAX_ORDER_QUANTITY}.`,
      { field: `items[${index}].quantity`, index },
    );
  }
  return value;
}

function normalizeUnitPrice(value: unknown, index: number): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    throw new InvalidOrderError(
      `El precio unitario del ítem ${index + 1} debe ser un entero no negativo en unidades monetarias mínimas.`,
      { field: `items[${index}].unitPrice`, index },
    );
  }
  return value;
}

export function normalizeOrderItemInput(value: unknown, index = 0): OrderItemInput {
  if (!isRecord(value)) {
    throw new InvalidOrderError(`El ítem ${index + 1} de la orden no es válido.`, {
      field: `items[${index}]`,
      index,
    });
  }

  return {
    productId: normalizeIdentifier(value.productId, `items[${index}].productId`),
    quantity: normalizeQuantity(value.quantity, index),
    unitPrice: normalizeUnitPrice(value.unitPrice, index),
  };
}

export function calculateTotalAmount(items: readonly OrderItemInput[]): number {
  let total = 0;

  items.forEach((item, index) => {
    if (
      !Number.isSafeInteger(item.quantity) ||
      !Number.isSafeInteger(item.unitPrice) ||
      item.quantity <= 0 ||
      item.unitPrice < 0
    ) {
      throw new InvalidOrderError(`El ítem ${index + 1} tiene importes inválidos.`, {
        field: `items[${index}]`,
        index,
      });
    }

    const lineAmount = item.quantity * item.unitPrice;
    if (!Number.isSafeInteger(lineAmount) || !Number.isSafeInteger(total + lineAmount)) {
      throw new InvalidOrderError('El monto total de la orden excede el rango seguro.', {
        field: 'totalAmount',
      });
    }
    total += lineAmount;
  });

  return total;
}

export function normalizeOrderItems(value: unknown): OrderItemInput[] {
  if (!Array.isArray(value) || value.length === 0) {
    return invalid('items', 'La orden debe contener al menos un ítem.');
  }
  if (value.length > MAX_ORDER_ITEMS) {
    return invalid('items', `La orden no puede contener más de ${MAX_ORDER_ITEMS} ítems.`);
  }

  const items = value.map((item, index) => normalizeOrderItemInput(item, index));
  calculateTotalAmount(items);
  return items;
}

export function normalizeCreateOrderInput(input: CreateOrderInput): CreateOrderInput {
  const candidate = input as unknown;
  if (!isRecord(candidate)) {
    return invalid('body', 'El cuerpo para crear la orden no es válido.');
  }

  return {
    customerId: normalizeIdentifier(candidate.customerId, 'customerId'),
    items: normalizeOrderItems(candidate.items),
  };
}

export function normalizeUpdateOrderInput(input: UpdateOrderInput): UpdateOrderInput {
  const candidate = input as unknown;
  if (!isRecord(candidate)) {
    return invalid('body', 'El cuerpo para actualizar la orden no es válido.');
  }

  return {
    customerId: normalizeIdentifier(candidate.customerId, 'customerId'),
    status: normalizeOrderStatus(candidate.status),
    items: normalizeOrderItems(candidate.items),
  };
}

export const validateCreateOrderInput = normalizeCreateOrderInput;
export const validateUpdateOrderInput = normalizeUpdateOrderInput;
export const assertValidCreateOrderInput = normalizeCreateOrderInput;
export const assertValidUpdateOrderInput = normalizeUpdateOrderInput;
export const sumOrderItems = calculateTotalAmount;