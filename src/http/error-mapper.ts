import { BadRequestError, ConflictError, NotFoundError } from '../infra/http-error.js';
import { DomainError } from '../domain/errors.js';

export function toHttpError(err: unknown): BadRequestError | ConflictError | NotFoundError | null {
  if (!(err instanceof DomainError)) return null;
  switch (err.code) {
    case 'employee_not_found':
    case 'document_type_not_found':
    case 'requirement_not_found':
      return new NotFoundError(err.message);
    case 'employee_cpf_conflict':
    case 'document_type_name_conflict':
      return new ConflictError(err.message);
    case 'bad_request':
    case 'requirement_not_linked':
      return new BadRequestError(err.message);
    default:
      return new BadRequestError(err.message);
  }
}

export function asyncRoute<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>
): (...args: TArgs) => Promise<void> {
  return (async (...args: TArgs) => {
    try {
      await fn(...args);
    } catch (err) {
      const next = args[2] as (e?: unknown) => void;
      const httpErr = toHttpError(err);
      next(httpErr ?? err);
    }
  }) as unknown as (...args: TArgs) => Promise<void>;
}

