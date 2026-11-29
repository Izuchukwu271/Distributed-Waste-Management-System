import { buildApp } from './app.js';
import { config } from './config/env.js';

async function start(): Promise<void> {
  const app = await buildApp();

  let isShuttingDown = false;

  async function shutdown(signal: NodeJS.Signals): Promise<void> {
    if (isShuttingDown) {
      return;
    }

    isShuttingDown = true;

    app.log.info(`Received ${signal}. Shutting down gracefully...`);

    try {
      await app.close();
      app.log.info('Gateway shut down successfully.');
    } catch (error) {
      app.log.error(error, 'Error during gateway shutdown.');
      process.exitCode = 1;
    }
  }

  process.once('SIGINT', () => {
    void shutdown('SIGINT');
  });

  process.once('SIGTERM', () => {
    void shutdown('SIGTERM');
  });

  try {
    await app.listen({
      host: config.HOST,
      port: config.PORT,
    });
  } catch (error) {
    app.log.error(error, 'Failed to start gateway.');
    await app.close();
    process.exitCode = 1;
  }
}

void start().catch((error: unknown) => {
  console.error('Gateway initialization failed:', error);
  process.exitCode = 1;
});
