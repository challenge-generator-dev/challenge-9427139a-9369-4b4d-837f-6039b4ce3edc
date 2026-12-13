// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { ScanCommand } from '@aws-sdk/lib-dynamodb';
import type { ScanCommandInput } from '@aws-sdk/lib-dynamodb';
import type { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import type { AttributeValue } from '@aws-sdk/client-dynamodb';

import { InvalidCursorError } from '../../domain/orders/errors';
import { OrderPage, OrderSummary } from '../../domain/orders/OrderPage';
import { OrderPageQuery, OrderPageRepository } from '../../domain/orders/OrderPageRepository';
import { OrdersTableConfig } from './OrdersTableConfig';

const SUMMARY_PROJECTION = 'orderId, customerId, #status, totalAmount, createdAt';
const SUMMARY_ATTRIBUTE_NAMES = Object.freeze({ '#status': 'status' });

export class DynamoOrderPageRepository implements OrderPageRepository {
  private readonly tableName: string;

  public constructor(
    private readonly documentClient: DynamoDBDocumentClient,
    config: OrdersTableConfig | string,
  ) {
    this.tableName = resolveTableName(config);
  }

  public async fetchPage(query: OrderPageQuery): Promise<OrderPage> {
    throw new Error('TODO(reto): fetchPage');
  }
}

function resolveTableName(config: OrdersTableConfig | string): string {
  if (typeof config === 'string') {
    const name = config.trim();
    if (name === '') {
      throw new Error('El nombre de la tabla de órdenes es obligatorio.');
    }
    return name;
  }

  const candidate = config as unknown as Record<string, unknown>;
  const raw = candidate.tableName ?? candidate.ordersTableName ?? candidate.dynamoDbTableName;
  if (typeof raw !== 'string' || raw.trim() === '') {
    throw new Error('El nombre de la tabla de órdenes es obligatorio.');
  }
  return raw.trim();
}

function decodeCursor(cursor: string): Record<string, AttributeValue> {
  try {
    return OrderPage.decodeCursor(cursor) as unknown as Record<string, AttributeValue>;
  } catch (error) {
    if (error instanceof InvalidCursorError) {
      throw error;
    }
    throw new InvalidCursorError('El cursor de paginación no es válido.', { cursor }, error);
  }
}

function toOrderSummary(item: Record<string, unknown>): OrderSummary {
  return {
    orderId: asString(item.orderId),
    customerId: asString(item.customerId),
    status: asString(item.status),
    totalAmount: asNumber(item.totalAmount),
    createdAt: asDateString(item.createdAt),
  };
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : String(value ?? '');
}

function asNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function asDateString(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return new Date(value).toISOString();
  }
  return new Date(0).toISOString();
}