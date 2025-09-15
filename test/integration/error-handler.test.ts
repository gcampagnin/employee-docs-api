import express, { type Application } from 'express';
import request from 'supertest';
import { errorHandler } from '../../src/middlewares/error-handler.js';
import { NotFoundError, BadRequestError } from '../../src/infra/http-error.js';

describe('error handler middleware', () => {
  const buildApp = (): Application => {
    const app = express();
    app.get('/throw-not-found', () => {
      throw new NotFoundError('X not found');
    });
    app.get('/throw-bad-request', () => {
      throw new BadRequestError('Invalid');
    });
    app.get('/throw-unknown', () => {
      // eslint-disable-next-line @typescript-eslint/no-throw-literal
      throw new Error('boom');
    });
    app.use(errorHandler);
    return app;
  };

  it('maps HttpError to status and JSON body', async () => {
    const app = buildApp();
    const res = await request(app).get('/throw-not-found');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ code: 'not_found', message: 'X not found' });
  });

  it('returns 400 for BadRequestError', async () => {
    const app = buildApp();
    const res = await request(app).get('/throw-bad-request');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ code: 'bad_request', message: 'Invalid' });
  });

  it('returns 500 for unknown error', async () => {
    const app = buildApp();
    const res = await request(app).get('/throw-unknown');
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ code: 'internal_error', message: 'Unexpected error' });
  });
});
