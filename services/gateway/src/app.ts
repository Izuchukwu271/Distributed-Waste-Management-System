import Fastify, { type FastifyInstance } from 'fastify';
import { config } from './config/env.js';

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger:
      config.NODE_ENV === 'test'
        ? false
        : {
            level: config.NODE_ENV === 'production' ? 'info' : 'debug',
          },
  });

  app.get('/health', async () => {
    return {
      status: 'ok',
    };
  });

  return app;
}
