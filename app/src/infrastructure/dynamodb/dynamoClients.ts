// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import type { DynamoDBClientConfig } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import type { EnvironmentConfig } from '../../config/environment';
import {
  buildOrdersTableConfig,
  type OrdersTableConfig,
} from './OrdersTableConfig';

export interface DynamoClientSettings {
  readonly region?: string;
  readonly endpoint?: string;
  readonly maxAttempts?: number;
}

export interface DynamoClients {
  readonly client: DynamoDBClient;
  readonly documentClient: DynamoDBDocumentClient;
  readonly config: OrdersTableConfig;
}

const DEFAULT_MAX_ATTEMPTS = 3;
const LOCAL_HOSTNAMES = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  'host.docker.internal',
  'dynamodb',
  'dynamodb-local',
  'localstack',
]);

/**
 * Detecta endpoints de desarrollo. Solo en esos casos se inyectan credenciales
 * ficticias para evitar que el SDK resuelva credenciales por IMDS.
 */
export function isLocalDynamoEndpoint(endpoint?: string): boolean {
  if (typeof endpoint !== 'string' || endpoint.trim() === '') {
    return false;
  }

  try {
    const hostname = new URL(endpoint).hostname.toLowerCase();
    return LOCAL_HOSTNAMES.has(hostname) || hostname.endsWith('.local');
  } catch {
    return false;
  }
}

export function buildDynamoClientConfig(
  config: OrdersTableConfig,
  overrides: DynamoClientSettings = {},
): DynamoDBClientConfig {
  const endpoint = overrides.endpoint ?? config.endpoint;
  const clientConfig: DynamoDBClientConfig = {
    region: overrides.region ?? config.region,
    maxAttempts: overrides.maxAttempts ?? DEFAULT_MAX_ATTEMPTS,
  };

  if (endpoint !== undefined && endpoint.trim() !== '') {
    clientConfig.endpoint = endpoint;

    if (isLocalDynamoEndpoint(endpoint)) {
      clientConfig.credentials = {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID?.trim() || 'local',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY?.trim() || 'local',
      };
    }
  }

  return clientConfig;
}

/**
 * Construye el cliente de bajo nivel. El constructor no abre sockets ni resuelve
 * credenciales de forma bloqueante: la conexión ocurre en el primer comando.
 */
export function createDynamoDbClient(
  config: OrdersTableConfig,
  overrides: DynamoClientSettings = {},
): DynamoDBClient {
  return new DynamoDBClient(buildDynamoClientConfig(config, overrides));
}

export function createDynamoDocumentClient(client: DynamoDBClient): DynamoDBDocumentClient {
  throw new Error('TODO(reto): createDynamoDocumentClient');
}

/**
 * Fábrica única para composición raíz y pruebas. Recibe el entorno ya validado
 * y devuelve cliente, DocumentClient y configuración de tabla coherentes entre sí.
 */
export function createDynamoClients(
  environment: EnvironmentConfig,
  overrides: DynamoClientSettings = {},
): DynamoClients {
  throw new Error('TODO(reto): createDynamoClients');
}

/** Alias de compatibilidad para la composición raíz. */
export const createDynamoClient = createDynamoDbClient;
/** Alias de compatibilidad para pruebas que solo necesitan el DocumentClient. */
export const createDocumentClient = createDynamoDocumentClient;