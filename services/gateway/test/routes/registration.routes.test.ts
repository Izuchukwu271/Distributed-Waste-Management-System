import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../../src/app.js';

describe('Gateway application', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should respond successfully to the health check', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    expect(response.statusCode).toBe(200);

    expect(response.json()).toEqual({
      status: 'ok',
    });
  });

  describe('POST /api/v1/auth/register', () => {
    const validCitizen = {
      full_name: 'John Doe',
      email: 'john@example.com',
      password: 'A-Strong-Password-123',
    };

    it('should accept a valid registration request', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: validCitizen,
      });

      expect(response.statusCode).toBe(200);

      expect(response.json()).toEqual({
        message: 'Registration endpoint validation is working.',
      });
    });

    it('should reject a request with a missing full name', async () => {
      const { full_name, ...payload } = validCitizen;

      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload,
      });

      expect(response.statusCode).toBe(400);
      expect(response.json().error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject an invalid email address', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: {
          ...validCitizen,
          email: 'not-an-email',
        },
      });

      expect(response.statusCode).toBe(400);
      expect(response.json().error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject a password shorter than eight characters', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: {
          ...validCitizen,
          password: 'short',
        },
      });

      expect(response.statusCode).toBe(400);
      expect(response.json().error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject unexpected fields', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: {
          ...validCitizen,
          is_admin: true,
        },
      });

      expect(response.statusCode).toBe(400);
      expect(response.json().error.code).toBe('VALIDATION_ERROR');
    });
  });
});
