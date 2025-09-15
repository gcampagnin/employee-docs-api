import { toHttpError } from '../../src/http/error-mapper.js';
import { DomainError } from '../../src/domain/errors.js';
import { BadRequestError, ConflictError, NotFoundError } from '../../src/infra/http-error.js';

describe('error-mapper', () => {
  it('maps not found domain errors', () => {
    const e = new DomainError('employee_not_found', 'Employee not found');
    const http = toHttpError(e);
    expect(http).toBeInstanceOf(NotFoundError);
    expect(http?.message).toBe('Employee not found');
  });

  it('maps conflicts', () => {
    const e = new DomainError('document_type_name_conflict', 'Name exists');
    const http = toHttpError(e);
    expect(http).toBeInstanceOf(ConflictError);
  });

  it('maps bad requests for business errors', () => {
    const e = new DomainError('requirement_not_linked', 'Not linked');
    const http = toHttpError(e);
    expect(http).toBeInstanceOf(BadRequestError);
  });

  it('returns null for non-domain errors', () => {
    const http = toHttpError(new Error('x'));
    expect(http).toBeNull();
  });
});

