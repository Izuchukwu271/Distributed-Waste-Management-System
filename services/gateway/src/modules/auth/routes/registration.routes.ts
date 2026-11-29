import type { FastifyInstance } from 'fastify';
import { registrationSchema } from '../schemas/registration.schema.js';

export async function registrationRoutes(app: FastifyInstance): Promise<void> {
  app.post(
    '/register',
    {
      schema: registrationSchema,
    },
    async () => {
      return {
        message: 'Registration endpoint validation is working.',
      };
    },
  );
}
