import { BadRequestError } from '../infra/http-error.js';

export type Pagination = { limit: number; offset: number };

export function parseUUID(value: unknown, fieldName: string): string {
  if (typeof value !== 'string') throw new BadRequestError(`${fieldName} must be a string`);
  const re = /^[0-9a-fA-F-]{36}$/; // basic UUID v4 format check
  if (!re.test(value)) throw new BadRequestError(`${fieldName} must be a valid UUID`);
  return value;
}

export function parseString(value: unknown, fieldName: string): string {
  if (typeof value !== 'string') throw new BadRequestError(`${fieldName} must be a string`);
  const trimmed = value.trim();
  if (trimmed.length === 0) throw new BadRequestError(`${fieldName} cannot be empty`);
  return trimmed;
}

export function parseBoolean(value: unknown, fieldName: string): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const v = value.toLowerCase();
    if (v === 'true') return true;
    if (v === 'false') return false;
  }
  throw new BadRequestError(`${fieldName} must be boolean`);
}

export function parseDate(value: unknown, fieldName: string): Date {
  if (value instanceof Date) return value;
  if (typeof value === 'string') {
    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) return d;
  }
  throw new BadRequestError(`${fieldName} must be a valid ISO date`);
}

export function parseJsonObject(value: unknown, fieldName: string): Record<string, unknown> | undefined {
  if (value == null) return undefined;
  if (typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>;
  throw new BadRequestError(`${fieldName} must be an object`);
}

export function parsePaginationFromQuery(query: Record<string, unknown>): Pagination {
  // Accept page/pageSize or limit/offset
  const pageStr = typeof query.page === 'string' ? query.page : undefined;
  const pageSizeStr = typeof query.pageSize === 'string' ? query.pageSize : undefined;
  const limitStr = typeof query.limit === 'string' ? query.limit : undefined;
  const offsetStr = typeof query.offset === 'string' ? query.offset : undefined;

  let limit = 20;
  let offset = 0;
  if (pageStr || pageSizeStr) {
    const page = Math.max(1, Number(pageStr ?? '1'));
    const pageSize = Math.min(100, Math.max(1, Number(pageSizeStr ?? '20')));
    if (!Number.isFinite(page) || !Number.isFinite(pageSize)) {
      throw new BadRequestError('Invalid pagination params');
    }
    limit = pageSize;
    offset = (page - 1) * pageSize;
    return { limit, offset };
  }
  if (limitStr || offsetStr) {
    const l = Number(limitStr ?? '20');
    const o = Number(offsetStr ?? '0');
    if (!Number.isFinite(l) || !Number.isFinite(o) || l <= 0 || l > 100 || o < 0) {
      throw new BadRequestError('Invalid pagination params');
    }
    limit = l;
    offset = o;
  }
  return { limit, offset };
}

export function validateCpf(value: string): boolean {
  // Basic CPF validation: remove non-digits, check length and verifying digits
  const cpf = value.replace(/\D/g, '');
  if (cpf.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false; // repeated digits
  const calc = (base: string, factor: number): number => {
    let total = 0;
    for (let i = 0; i < base.length; i++) total += Number(base[i]) * (factor - i);
    const mod = (total * 10) % 11;
    return mod === 10 ? 0 : mod;
  };
  const d1 = calc(cpf.slice(0, 9), 10);
  const d2 = calc(cpf.slice(0, 10), 11);
  return d1 === Number(cpf[9]) && d2 === Number(cpf[10]);
}

