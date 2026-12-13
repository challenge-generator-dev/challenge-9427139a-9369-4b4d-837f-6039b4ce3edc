import { InvalidCursorError } from './errors';
import type { OrderSummarySnapshot } from './Order';

export type { OrderSummarySnapshot };
export type OrderSummary = OrderSummarySnapshot;
export type OrderSummaryResponse = OrderSummarySnapshot;
export type OrderPageItem = OrderSummarySnapshot;

export interface OrderPageResponse {
  items: OrderSummarySnapshot[];
  nextCursor: string | null;
}

export type OrderPageResult = OrderPageResponse;
export type OrderCursorPayload = Record<string, unknown>;

const BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/;
const MAX_CURSOR_LENGTH = 8192;

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

export function encodeOrderCursor(lastEvaluatedKey: unknown): string {
  if (!isPlainRecord(lastEvaluatedKey) || Object.keys(lastEvaluatedKey).length === 0) {
    throw new InvalidCursorError(
      'No se puede codificar un cursor sin una clave de continuación.',
    );
  }

  let serialized: string;
  try {
    serialized = JSON.stringify(lastEvaluatedKey);
  } catch (cause) {
    throw new InvalidCursorError('La clave de continuación no es serializable.', undefined, cause);
  }

  if (typeof serialized !== 'string' || serialized.length > MAX_CURSOR_LENGTH) {
    throw new InvalidCursorError('La clave de continuación excede el tamaño permitido.');
  }

  return Buffer.from(serialized, 'utf8').toString('base64url');
}

export function decodeOrderCursor(cursor: string): OrderCursorPayload {
  if (
    typeof cursor !== 'string' ||
    cursor.length === 0 ||
    cursor.length > MAX_CURSOR_LENGTH ||
    !BASE64URL_PATTERN.test(cursor)
  ) {
    throw new InvalidCursorError();
  }

  let parsed: unknown;
  try {
    const serialized = Buffer.from(cursor, 'base64url').toString('utf8');
    parsed = JSON.parse(serialized);
  } catch (cause) {
    throw new InvalidCursorError('El cursor no contiene una clave de continuación válida.', undefined, cause);
  }

  if (!isPlainRecord(parsed) || Object.keys(parsed).length === 0) {
    throw new InvalidCursorError('El cursor no contiene una clave de continuación válida.');
  }

  return parsed;
}

export const encodeCursor = encodeOrderCursor;
export const decodeCursor = decodeOrderCursor;
export const encodeLastEvaluatedKey = encodeOrderCursor;
export const decodeLastEvaluatedKey = decodeOrderCursor;

export class OrderPage {
  private readonly _items: OrderSummarySnapshot[];

  public readonly nextCursor: string | null;

  constructor(
    items: readonly OrderSummarySnapshot[] = [],
    nextCursor: string | null = null,
  ) {
    this._items = items.map((item) =>
      Object.freeze({
        orderId: item.orderId,
        customerId: item.customerId,
        status: item.status,
        totalAmount: item.totalAmount,
        createdAt: item.createdAt,
      }),
    );
    Object.freeze(this._items);
    this.nextCursor =
      typeof nextCursor === 'string' && nextCursor.trim() !== '' ? nextCursor : null;
  }

  public static fromResponse(response: OrderPageResponse): OrderPage {
    return new OrderPage(response.items, response.nextCursor);
  }

  public static fromItems(
    items: readonly OrderSummarySnapshot[],
    nextCursor: string | null = null,
  ): OrderPage {
    return new OrderPage(items, nextCursor);
  }

  public static empty(): OrderPage {
    return new OrderPage([], null);
  }

  public static encodeCursor(lastEvaluatedKey: unknown): string {
    return encodeOrderCursor(lastEvaluatedKey);
  }

  public static decodeCursor(cursor: string): OrderCursorPayload {
    return decodeOrderCursor(cursor);
  }

  public get items(): OrderSummarySnapshot[] {
    return this._items.map((item) => ({ ...item }));
  }

  public get orders(): OrderSummarySnapshot[] {
    return this.items;
  }

  public get size(): number {
    return this._items.length;
  }

  public get isEmpty(): boolean {
    return this._items.length === 0;
  }

  public get hasNextPage(): boolean {
    return this.nextCursor !== null;
  }

  public toResponse(): OrderPageResponse {
    return {
      items: this.items,
      nextCursor: this.nextCursor,
    };
  }

  public toJSON(): OrderPageResponse {
    return this.toResponse();
  }
}