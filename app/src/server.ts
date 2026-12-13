import type { Express } from 'express';
import type { Server as HttpServer } from 'http';
import {
  createApp,
  createApplicationDependencies,
  getDefaultApplicationDependencies,
  type OrderApplicationRuntime,
} from './app';
import { loadEnvironment, type EnvironmentConfig } from './config/environment';
import { createOrdersTable } from './infrastructure/dynamodb/createOrdersTable';

export interface StartServerOptions {
  readonly environment?: EnvironmentConfig;
  readonly port?: number;
  readonly dependencies?: OrderApplicationRuntime;
}

export interface RunningApplication {
  readonly app: Express;
  readonly server: HttpServer;
  readonly environment: EnvironmentConfig;
  readonly dependencies: OrderApplicationRuntime;
  close(): Promise<void>;
}

function resolveApplicationRuntime(options: StartServerOptions): OrderApplicationRuntime {
  if (options.dependencies !== undefined) {
    return options.dependencies;
  }
  if (options.environment !== undefined) {
    return createApplicationDependencies(options.environment);
  }
  return getDefaultApplicationDependencies();
}

function listen(application: Express, port: number): Promise<HttpServer> {
  return new Promise<HttpServer>((resolve, reject) => {
    const httpServer = application.listen(port);

    const handleListening = (): void => {
      httpServer.removeListener('error', handleStartupError);
      httpServer.on('error', (error: Error) => {
        console.error('[orders-api] Error en el servidor HTTP.', error);
      });
      resolve(httpServer);
    };

    const handleStartupError = (error: Error): void => {
      httpServer.removeListener('listening', handleListening);
      reject(error);
    };

    httpServer.once('listening', handleListening);
    httpServer.once('error', handleStartupError);
  });
}

function scheduleOrdersTableProvisioning(dependencies: OrderApplicationRuntime): void {
  const { autoCreateOrdersTable, tableName } = dependencies.tableConfig;
  if (!autoCreateOrdersTable) {
    return;
  }

  const immediate = setImmediate(() => {
    void Promise.resolve()
      .then(() => createOrdersTable(dependencies.clients.client, dependencies.tableConfig))
      .then(() => {
        console.log(`[orders-api] La tabla de órdenes "${tableName}" está disponible.`);
      })
      .catch((error: unknown) => {
        console.error(
          `[orders-api] No fue posible aprovisionar la tabla "${tableName}". La API HTTP continúa activa.`,
          error
        );
      });
  });
  immediate.unref();
}

export async function startServer(options: StartServerOptions = {}): Promise<RunningApplication> {
  const dependencies = resolveApplicationRuntime(options);
  const environment = options.environment ?? dependencies.environment ?? loadEnvironment();
  const port = options.port ?? environment.port;

  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new RangeError(`El puerto HTTP configurado no es válido: ${port}.`);
  }

  const application = createApp(dependencies);
  const httpServer = await listen(application, port);
  const address = httpServer.address();
  const listeningPort =
    address !== null && typeof address === 'object' ? address.port : port;

  console.log(
    `[orders-api] Servidor HTTP escuchando en el puerto ${listeningPort} (${environment.nodeEnv}).`
  );

  scheduleOrdersTableProvisioning(dependencies);

  let closePromise: Promise<void> | undefined;
  const close = (): Promise<void> => {
    if (closePromise === undefined) {
      closePromise = new Promise<void>((resolve, reject) => {
        httpServer.close((error) => {
          dependencies.clients.client.destroy();
          if (error !== undefined) {
            reject(error);
            return;
          }
          resolve();
        });
      });
    }
    return closePromise;
  };

  return {
    app: application,
    server: httpServer,
    environment,
    dependencies,
    close,
  };
}

export const bootstrap = startServer;
export const start = startServer;