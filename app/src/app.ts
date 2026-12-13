// TODO(reto): archivo stubbeado; implementa los cuerpos.
import express, {
  type Express,
  type NextFunction,
  type Request,
  type RequestHandler,
  type Response,
} from 'express';
import { createOrderQueryRouter } from './adapters/inbound/http/orders/createOrderQueryRouter';
import { createOrdersRouter } from './adapters/inbound/http/orders/createOrdersRouter';
import { OrderQueryService } from './application/orders/OrderQueryService';
import type { OrderQueryServicePort } from './application/orders/OrderQueryServicePort';
import { OrderService } from './application/orders/OrderService';
import type { OrderServicePort } from './application/orders/OrderServicePort';
import { loadEnvironment, type EnvironmentConfig } from './config/environment';
import { createDynamoClients, type DynamoClients } from './infrastructure/dynamodb/dynamoClients';
import { DynamoOrderPageRepository } from './infrastructure/dynamodb/DynamoOrderPageRepository';
import { DynamoOrderRepository } from './infrastructure/dynamodb/DynamoOrderRepository';
import type { OrdersTableConfig } from './infrastructure/dynamodb/OrdersTableConfig';

/**
 * Composición de la aplicación HTTP. Las dependencias se construyen en la raíz
 * y se inyectan por constructor; dominio y aplicación no conocen Express ni AWS.
 */
export interface OrderApplicationDependencies {
  readonly orderService: OrderServicePort;
  readonly orderQueryService: OrderQueryServicePort;
}

export interface OrderApplicationRuntime extends OrderApplicationDependencies {
  readonly environment: EnvironmentConfig;
  readonly tableConfig: OrdersTableConfig;
  readonly clients: DynamoClients;
  readonly orderRepository: DynamoOrderRepository;
  readonly orderPageRepository: DynamoOrderPageRepository;
}

export function createApplicationDependencies(
  environment: EnvironmentConfig = loadEnvironment()
): OrderApplicationRuntime {
  throw new Error('TODO(reto): createApplicationDependencies');
}

let defaultDependencies: OrderApplicationRuntime | undefined;

export function getDefaultApplicationDependencies(): OrderApplicationRuntime {
  if (defaultDependencies === undefined) {
    defaultDependencies = createApplicationDependencies();
  }
  return defaultDependencies;
}

function createLazyOrdersRouter(orderService: OrderServicePort): RequestHandler {
  throw new Error('TODO(reto): createLazyOrdersRouter');
}

function isMalformedJsonError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const candidate = error as { type?: unknown; status?: unknown };
  return (
    candidate.type === 'entity.parse.failed' ||
    (error instanceof SyntaxError && candidate.status === 400)
  );
}

function notFoundHandler(request: Request, response: Response): void {
  response.status(404).json({
    code: 'NOT_FOUND',
    message: `No existe la ruta ${request.method} ${request.originalUrl}.`,
  });
}

function applicationErrorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  next: NextFunction
): void {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (isMalformedJsonError(error)) {
    response.status(400).json({
      code: 'INVALID_JSON',
      message: 'El cuerpo de la solicitud no contiene JSON válido.',
    });
    return;
  }

  console.error('[orders-api] Error no controlado en la capa HTTP.', error);
  response.status(500).json({
    code: 'INTERNAL_ERROR',
    message: 'Ocurrió un error interno al procesar la solicitud.',
  });
}

export function createApp(dependencies: OrderApplicationDependencies): Express {
  if (
    dependencies === undefined ||
    dependencies === null ||
    dependencies.orderService === undefined ||
    dependencies.orderQueryService === undefined
  ) {
    throw new TypeError('createApp requiere orderService y orderQueryService.');
  }

  const application = express();
  application.disable('x-powered-by');
  application.use(express.json({ limit: '1mb' }));

  application.get('/health', (_request: Request, response: Response): void => {
    response.status(200).json({ status: 'ok' });
  });

  application.use('/orders', createOrderQueryRouter(dependencies.orderQueryService));
  application.use('/orders', createLazyOrdersRouter(dependencies.orderService));

  application.use(notFoundHandler);
  application.use(applicationErrorHandler);

  return application;
}

export const buildApp = createApp;
export const createApplication = createApp;
export const app: Express = createApp(getDefaultApplicationDependencies());

export default app;