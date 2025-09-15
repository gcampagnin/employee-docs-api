import { type NextFunction, type Request, type Response } from 'express';
import { logger } from '../infra/logger.js';
import {
  HttpError,
  InternalServerError,
  NotFoundError
} from '../infra/http-error.js';

export const notFoundHandler = (_req: Request, _res: Response, next: NextFunction): void => {
  next(new NotFoundError('Route not found'));
};

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof HttpError) {
    logger.error({
      event: 'http_error',
      method: req.method,
      path: req.path,
      status: err.status,
      code: err.code,
      message: err.message
    });
    res.status(err.status).json({ code: err.code, message: err.message });
    return;
  }

  // Do not leak internal error messages to clients
  const internal = new InternalServerError();

  logger.error({
    event: 'unexpected_error',
    method: req.method,
    path: req.path,
    status: 500,
    code: internal.code,
    message: internal.message,
    // keep original error message only in logs for debugging
    originalMessage: err instanceof Error ? err.message : undefined
  });
  res.status(500).json({ code: internal.code, message: internal.message });
};
