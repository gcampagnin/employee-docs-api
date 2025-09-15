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

  const internal =
    err instanceof Error ? new InternalServerError(err.message) : new InternalServerError();

  logger.error({
    event: 'unexpected_error',
    method: req.method,
    path: req.path,
    status: 500,
    code: internal.code,
    message: internal.message
  });
  res.status(500).json({ code: internal.code, message: internal.message });
};

