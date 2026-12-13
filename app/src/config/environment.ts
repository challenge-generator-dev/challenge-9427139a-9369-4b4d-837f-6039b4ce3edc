import * as dotenv from 'dotenv';

export class EnvironmentValidationError extends Error {
  public readonly variable: string;

  constructor(variable: string, message: string) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = 'EnvironmentValidationError';
    this.variable = variable;
  }
}

export interface EnvironmentConfig {
  readonly nodeEnv: string;
  readonly port: number;
  readonly isProduction: boolean;
  readonly isTest: boolean;
  readonly awsRegion: string;
  readonly region: string;
  readonly ordersTableName: string;
  readonly dynamoDbTableName: string;
  readonly tableName: string;
  readonly dynamoDbEndpoint?: string;
  readonly autoCreateOrdersTable: boolean;
}

const DEFAULT_PORT = 3000;
const DEFAULT_REGION = 'us-east-1';
const DEFAULT_TABLE_NAME = 'orders';
const DEFAULT_LOCAL_ENDPOINT = 'http://localhost:8000';

function readFirst(values: NodeJS.ProcessEnv, names: readonly string[]): string | undefined {
  for (const name of names) {
    const value = values[name];
    if (typeof value === 'string' && value.trim() !== '') {
      return value.trim();
    }
  }
  return undefined;
}

function parsePort(value: string | undefined): number {
  if (value === undefined) {
    return DEFAULT_PORT;
  }

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new EnvironmentValidationError(
      'PORT',
      `PORT debe ser un entero entre 1 y 65535; se recibió "${value}".`,
    );
  }
  return port;
}

function parseBoolean(value: string | undefined, variable: string, defaultValue: boolean): boolean {
  if (value === undefined) {
    return defaultValue;
  }

  const normalized = value.toLowerCase();
  if (['true', '1', 'yes', 'on'].includes(normalized)) {
    return true;
  }
  if (['false', '0', 'no', 'off'].includes(normalized)) {
    return false;
  }

  throw new EnvironmentValidationError(
    variable,
    `${variable} debe ser true o false; se recibió "${value}".`,
  );
}

function parseEndpoint(value: string | undefined, variable: string): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  try {
    const endpoint = new URL(value);
    if (endpoint.protocol !== 'http:' && endpoint.protocol !== 'https:') {
      throw new Error('protocolo no soportado');
    }
    return value;
  } catch {
    throw new EnvironmentValidationError(
      variable,
      `${variable} debe ser una URL HTTP o HTTPS válida; se recibió "${value}".`,
    );
  }
}

function parseNodeEnvironment(value: string | undefined): string {
  const nodeEnv = value ?? 'development';
  if (!/^[a-z][a-z0-9_-]{0,31}$/i.test(nodeEnv)) {
    throw new EnvironmentValidationError(
      'NODE_ENV',
      `NODE_ENV contiene caracteres no válidos: "${nodeEnv}".`,
    );
  }
  return nodeEnv.toLowerCase();
}

function parseRegion(value: string | undefined): string {
  const region = value ?? DEFAULT_REGION;
  if (!/^[a-z]{2}(-gov)?-[a-z]+-\d+$/.test(region)) {
    throw new EnvironmentValidationError(
      'AWS_REGION',
      `AWS_REGION no tiene un formato válido: "${region}".`,
    );
  }
  return region;
}

function parseTableName(value: string | undefined): string {
  const tableName = value ?? DEFAULT_TABLE_NAME;
  if (!/^[A-Za-z0-9_.-]{3,255}$/.test(tableName)) {
    throw new EnvironmentValidationError(
      'ORDERS_TABLE_NAME',
      `El nombre de la tabla no es válido: "${tableName}".`,
    );
  }
  return tableName;
}

export function loadEnvironment(source?: NodeJS.ProcessEnv): EnvironmentConfig {
  if (source === undefined) {
    const dotenvPath = process.env.DOTENV_CONFIG_PATH?.trim() || '.env';
    dotenv.config({ path: dotenvPath });
  }

  const values = source ?? process.env;
  const nodeEnv = parseNodeEnvironment(values.NODE_ENV);
  const isProduction = nodeEnv === 'production';
  const awsRegion = parseRegion(readFirst(values, ['AWS_REGION', 'AWS_DEFAULT_REGION']));
  const ordersTableName = parseTableName(
    readFirst(values, ['ORDERS_TABLE_NAME', 'DYNAMODB_TABLE_NAME']),
  );

  const configuredEndpoint = readFirst(values, ['DYNAMODB_ENDPOINT', 'AWS_DYNAMODB_ENDPOINT']);
  const defaultEndpoint = isProduction ? undefined : DEFAULT_LOCAL_ENDPOINT;
  const dynamoDbEndpoint = parseEndpoint(
    configuredEndpoint ?? defaultEndpoint,
    'DYNAMODB_ENDPOINT',
  );

  return Object.freeze({
    nodeEnv,
    port: parsePort(values.PORT),
    isProduction,
    isTest: nodeEnv === 'test',
    awsRegion,
    region: awsRegion,
    ordersTableName,
    dynamoDbTableName: ordersTableName,
    tableName: ordersTableName,
    dynamoDbEndpoint,
    autoCreateOrdersTable: parseBoolean(
      readFirst(values, ['DYNAMODB_AUTO_CREATE_TABLE', 'AUTO_CREATE_ORDERS_TABLE']),
      'DYNAMODB_AUTO_CREATE_TABLE',
      !isProduction,
    ),
  });
}

export const environment: EnvironmentConfig = loadEnvironment();
export const env: EnvironmentConfig = environment;
export const config: EnvironmentConfig = environment;

export function getEnvironment(refresh = false): EnvironmentConfig {
  return refresh ? loadEnvironment() : environment;
}

export const loadConfig = loadEnvironment;

export default environment;