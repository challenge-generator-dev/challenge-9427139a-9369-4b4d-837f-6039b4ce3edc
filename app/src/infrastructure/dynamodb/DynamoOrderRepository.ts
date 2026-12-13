// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
} from '@aws-sdk/lib-dynamodb';
import { Order, OrderProps } from '../../domain/orders/Order';
import { OrderConflictError } from '../../domain/orders/errors';
import { OrderRepository } from '../../domain/orders/OrderRepository';
import { OrdersTableConfig } from './OrdersTableConfig';

/**
 * Adaptador de salida que persiste las órdenes en DynamoDB.
 *
 * El puerto declara escrituras sin valor de retorno; las sobrecargas concretas
 * exponen además el resultado de la operación para que los casos de uso puedan
 * distinguir una escritura aplicada de una condición que no se cumplió.
 */
export class DynamoOrderRepository implements OrderRepository {
  private readonly tableName: string;

  public constructor(
    private readonly documentClient: DynamoDBDocumentClient,
    config: OrdersTableConfig | string,
  ) {
    this.tableName = resolveTableName(config);
  }

  public create(order: Order): Promise<Order>;
  public create(order: Order): Promise<void>;
  public async create(order: Order): Promise<any> {
    throw new Error('TODO(reto): create');
  }

  public async findById(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findById');
  }

  public update(order: Order): Promise<Order | null>;
  public update(order: Order): Promise<void>;
  public async update(order: Order): Promise<any> {
    throw new Error('TODO(reto): update');
  }

  public delete(orderId: string): Promise<boolean>;
  public delete(orderId: string): Promise<void>;
  public async delete(orderId: string): Promise<any> {
    throw new Error('TODO(reto): delete');
  }
}

function resolveTableName(config: OrdersTableConfig | string): string {
  if (typeof config === 'string') {
    if (config.trim() === '') {
      throw new Error('El nombre de la tabla de órdenes es obligatorio.');
    }
    return config.trim();
  }

  const source = (config ?? {}) as unknown as Record<string, unknown>;
  const raw = source.tableName ?? source.ordersTableName ?? source.name;
  if (typeof raw !== 'string' || raw.trim() === '') {
    throw new Error('El nombre de la tabla de órdenes es obligatorio.');
  }
  return raw.trim();
}

function isConditionalCheckFailed(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const candidate = error as { name?: unknown; code?: unknown; __type?: unknown };
  return (
    candidate.name === 'ConditionalCheckFailedException' ||
    candidate.code === 'ConditionalCheckFailedException' ||
    (typeof candidate.__type === 'string' &&
      candidate.__type.includes('ConditionalCheckFailedException'))
  );
}