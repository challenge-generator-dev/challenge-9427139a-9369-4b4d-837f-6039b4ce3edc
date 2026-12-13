// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  CreateTableCommand,
  DescribeTableCommand,
  DynamoDBClient,
} from '@aws-sdk/client-dynamodb';
import { OrdersTableConfig } from './OrdersTableConfig';
import { OrdersTableProvisioningError } from './OrdersTableProvisioningError';

const POLL_INTERVAL_MS = 250;
const MAX_WAIT_MS = 10_000;

/**
 * Aprovisiona la tabla de órdenes únicamente para entornos locales de desarrollo
 * y pruebas. En un entorno real la tabla la gestiona la infraestructura.
 */
export async function createOrdersTable(
  client: DynamoDBClient,
  config: OrdersTableConfig,
): Promise<void> {
  throw new Error('TODO(reto): createOrdersTable');
}

async function createTable(client: DynamoDBClient, tableName: string): Promise<void> {
  try {
    await client.send(
      new CreateTableCommand({
        TableName: tableName,
        KeySchema: [{ AttributeName: 'orderId', KeyType: 'HASH' }],
        AttributeDefinitions: [{ AttributeName: 'orderId', AttributeType: 'S' }],
        BillingMode: 'PAY_PER_REQUEST',
      }),
    );
  } catch (error) {
    throw new OrdersTableProvisioningError(
      `No fue posible crear la tabla "${tableName}": ${describeError(error)}`,
    );
  }
}

async function waitUntilActive(client: DynamoDBClient, tableName: string): Promise<void> {
  const deadline = Date.now() + MAX_WAIT_MS;
  let lastStatus: string | null = null;

  while (Date.now() <= deadline) {
    lastStatus = await describeTableStatus(client, tableName);
    if (lastStatus === 'ACTIVE') {
      return;
    }

    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      break;
    }
    await delay(Math.min(POLL_INTERVAL_MS, remaining));
  }

  throw new OrdersTableProvisioningError(
    `La tabla "${tableName}" no alcanzó el estado ACTIVE dentro de ${MAX_WAIT_MS} ms ` +
      `(último estado observado: ${lastStatus ?? 'desconocido'}).`,
  );
}

async function describeTableStatus(
  client: DynamoDBClient,
  tableName: string,
): Promise<string | null> {
  try {
    const response = await client.send(new DescribeTableCommand({ TableName: tableName }));
    return response.Table?.TableStatus ?? null;
  } catch (error) {
    if (isResourceNotFound(error)) {
      return null;
    }
    throw new OrdersTableProvisioningError(
      `No fue posible describir la tabla "${tableName}": ${describeError(error)}`,
    );
  }
}

function resolveTableName(config: OrdersTableConfig): string {
  const source = (config ?? {}) as unknown as Record<string, unknown>;
  const raw = source.tableName ?? source.ordersTableName ?? source.name;

  if (typeof raw !== 'string' || raw.trim() === '') {
    throw new OrdersTableProvisioningError(
      'El nombre de la tabla de órdenes es obligatorio para aprovisionarla.',
    );
  }

  return raw.trim();
}

function isResourceNotFound(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const candidate = error as { name?: unknown; code?: unknown; __type?: unknown };
  return (
    candidate.name === 'ResourceNotFoundException' ||
    candidate.code === 'ResourceNotFoundException' ||
    (typeof candidate.__type === 'string' &&
      candidate.__type.includes('ResourceNotFoundException'))
  );
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}