import { startServer, type RunningApplication } from './server';

let runningApplication: RunningApplication | undefined;
let shutdownInProgress = false;

function formatError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function main(): Promise<void> {
  runningApplication = await startServer();

  const handleSignal = (signal: NodeJS.Signals): void => {
    if (shutdownInProgress) {
      return;
    }
    shutdownInProgress = true;

    const application = runningApplication;
    if (application === undefined) {
      process.exitCode = 0;
      return;
    }

    console.log(`[orders-api] Señal ${signal} recibida. Cerrando el servidor HTTP.`);
    void application
      .close()
      .then(() => {
        process.exitCode = 0;
      })
      .catch((error: unknown) => {
        console.error(`[orders-api] Error al cerrar la aplicación: ${formatError(error)}`);
        process.exitCode = 1;
      });
  };

  process.once('SIGINT', () => handleSignal('SIGINT'));
  process.once('SIGTERM', () => handleSignal('SIGTERM'));
}

if (require.main === module) {
  void main().catch((error: unknown) => {
    console.error(`[orders-api] No fue posible iniciar la aplicación: ${formatError(error)}`);
    process.exitCode = 1;
  });
}

export { main };