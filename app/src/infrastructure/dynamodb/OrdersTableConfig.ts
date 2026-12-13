import type { EnvironmentConfig } from '../../config/environment';

/**
 * Configuración de la tabla de órdenes en DynamoDB.
 * Este módulo describe la forma física de la tabla y construye la configuración
 * inmutable que consumen los adaptadores de salida. No lee process.env directamente.
 */

/** Atributo que actúa como clave de partición de la tabla de órdenes. */
export const ORDERS_TABLE_PARTITION_KEY = 'orderId';
/** Modo de facturación por defecto: pago por solicitud, sin capacidad provisionada. */
export const ORDERS_TABLE_BILLING_MODE = 'PAY_PER_REQUEST' as const;
/** Nombre de tabla usado cuando el entorno no define uno explícito. */
export const DEFAULT_ORDERS_TABLE_NAME = 'orders';
/** Región usada únicamente como respaldo cuando no hay configuración disponible. */
export const DEFAULT_ORDERS_TABLE_REGION = 'us-east-1';

export interface OrdersTableKeySchemaElement {
  readonly AttributeName: string;
  readonly KeyType: 'HASH' | 'RANGE';
}

export interface OrdersTableAttributeDefinition {
  readonly AttributeName: string;
  readonly AttributeType: 'S' | 'N' | 'B';
}

/**
 * Definición física de la tabla. El aprovisionamiento real (CreateTableCommand,
 * DescribeTable y espera de estado ACTIVE) vive en createOrdersTable.ts; aquí
 * solo se describe la forma que ese proceso debe aplicar.
 */
export interface OrdersTableDefinition {
  readonly TableName: string;
  readonly KeySchema: OrdersTableKeySchemaElement[];
  readonly AttributeDefinitions: OrdersTableAttributeDefinition[];
  readonly BillingMode: typeof ORDERS_TABLE_BILLING_MODE;
}

/**
 * Configuración inmutable que consumen los adaptadores de salida DynamoDB.
 * Los repositorios solo necesitan tableName; region, endpoint y
 * autoCreateOrdersTable permiten que el arranque local comparta la misma fuente
 * de verdad sin volver a leer process.env.
 */
export interface OrdersTableConfig {
  readonly tableName: string;
  readonly region: string;
  readonly endpoint?: string;
  readonly autoCreateOrdersTable: boolean;
  readonly partitionKey: string;
  readonly definition: OrdersTableDefinition;
}

const KEY_SCHEMA: readonly OrdersTableKeySchemaElement[] = Object.freeze([
  Object.freeze({ AttributeName: ORDERS_TABLE_PARTITION_KEY, KeyType: 'HASH' as const }),
]);

const ATTRIBUTE_DEFINITIONS: readonly OrdersTableAttributeDefinition[] = Object.freeze([
  Object.freeze({ AttributeName: ORDERS_TABLE_PARTITION_KEY, AttributeType: 'S' as const }),
]);

export function buildOrdersTableDefinition(tableName: string): OrdersTableDefinition {
  return {
    TableName: tableName,
    KeySchema: KEY_SCHEMA.map((element) => ({ ...element })),
    AttributeDefinitions: ATTRIBUTE_DEFINITIONS.map((attribute) => ({ ...attribute })),
    BillingMode: ORDERS_TABLE_BILLING_MODE,
  };
}

export function isOrdersTableConfig(value: unknown): value is OrdersTableConfig {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<OrdersTableConfig>;
  return (
    typeof candidate.tableName === 'string' &&
    candidate.tableName.trim() !== '' &&
    typeof candidate.region === 'string' &&
    typeof candidate.definition === 'object' &&
    candidate.definition !== null
  );
}

export function buildOrdersTableConfig(environment: EnvironmentConfig): OrdersTableConfig {
  const tableName =
    environment.ordersTableName ||
    environment.dynamoDbTableName ||
    environment.tableName ||
    DEFAULT_ORDERS_TABLE_NAME;
  const region = environment.region || environment.awsRegion || DEFAULT_ORDERS_TABLE_REGION;

  return Object.freeze({
    tableName,
    region,
    endpoint: environment.dynamoDbEndpoint,
    autoCreateOrdersTable: environment.autoCreateOrdersTable,
    partitionKey: ORDERS_TABLE_PARTITION_KEY,
    definition: Object.freeze(buildOrdersTableDefinition(tableName)),
  });
}

/**
 * Normaliza las formas aceptadas por los adaptadores: una configuración ya
 * construida, el nombre de tabla o el entorno completo. No valida el nombre
 * contra DynamoDB: esa responsabilidad pertenece al aprovisionamiento local.
 */
export function resolveOrdersTableConfig(
  source: string | EnvironmentConfig | OrdersTableConfig,
  environment?: EnvironmentConfig,
): OrdersTableConfig {
  if (isOrdersTableConfig(source)) {
    return source;
  }

  if (typeof source !== 'string') {
    return buildOrdersTableConfig(source);
  }

  const base = environment ? buildOrdersTableConfig(environment) : undefined;
  const tableName = source.trim() || base?.tableName || DEFAULT_ORDERS_TABLE_NAME;

  return Object.freeze({
    tableName,
    region: base?.region ?? DEFAULT_ORDERS_TABLE_REGION,
    endpoint: base?.endpoint,
    autoCreateOrdersTable: base?.autoCreateOrdersTable ?? false,
    partitionKey: ORDERS_TABLE_PARTITION_KEY,
    definition: Object.freeze(buildOrdersTableDefinition(tableName)),
  });
}

/**
 * Alias de compatibilidad para los consumidores que piden la configuración
 * de la tabla por su nombre corto. Delega en resolveOrdersTableConfig para
 * que exista una única fuente de verdad de la normalización.
 */
export const ordersTableConfig = resolveOrdersTableConfig;