import { BadRequestError } from '../../src/infra/http-error.js';
import {
  parseUUID,
  parseString,
  parseBoolean,
  parseDate,
  parseJsonObject,
  parsePaginationFromQuery,
  validateCpf
} from '../../src/http/validators.js';

describe('validators', () => {
  it('parseUUID accepts v4-like format and rejects invalid', () => {
    expect(parseUUID('11111111-1111-1111-1111-111111111111', 'id')).toBe(
      '11111111-1111-1111-1111-111111111111'
    );
    expect(() => parseUUID(123 as unknown as string, 'id')).toThrow(BadRequestError);
    expect(() => parseUUID('not-a-uuid', 'id')).toThrow(BadRequestError);
  });

  it('parseString trims and rejects empty or non-string', () => {
    expect(parseString('  hello  ', 'name')).toBe('hello');
    expect(() => parseString('', 'name')).toThrow(BadRequestError);
    expect(() => parseString(123 as unknown as string, 'name')).toThrow(BadRequestError);
  });

  it('parseBoolean parses boolean and string values and rejects others', () => {
    expect(parseBoolean(true, 'active')).toBe(true);
    expect(parseBoolean('true', 'active')).toBe(true);
    expect(parseBoolean('false', 'active')).toBe(false);
    expect(() => parseBoolean('x', 'active')).toThrow(BadRequestError);
  });

  it('parseDate parses ISO date and rejects invalid', () => {
    const d = parseDate('2024-01-01T00:00:00Z', 'hiredAt');
    expect(d.toISOString()).toBe('2024-01-01T00:00:00.000Z');
    expect(() => parseDate('nope', 'hiredAt')).toThrow(BadRequestError);
  });

  it('parseJsonObject accepts objects, undefined for null/undefined and rejects arrays/primitives', () => {
    expect(parseJsonObject({ x: 1 }, 'metadata')).toEqual({ x: 1 });
    expect(parseJsonObject(undefined, 'metadata')).toBeUndefined();
    expect(parseJsonObject(null, 'metadata')).toBeUndefined();
    expect(() => parseJsonObject([], 'metadata')).toThrow(BadRequestError);
    expect(() => parseJsonObject('x', 'metadata')).toThrow(BadRequestError);
  });

  it('parsePaginationFromQuery supports page/pageSize and limit/offset and validates/clamps bounds', () => {
    expect(parsePaginationFromQuery({ page: '2', pageSize: '10' })).toEqual({ limit: 10, offset: 10 });
    expect(parsePaginationFromQuery({ limit: '5', offset: '15' })).toEqual({ limit: 5, offset: 15 });
    expect(parsePaginationFromQuery({})).toEqual({ limit: 20, offset: 0 });
    expect(() => parsePaginationFromQuery({ limit: '0' })).toThrow(BadRequestError);
    // Page/pageSize are clamped to [1..] and [1..100]
    expect(parsePaginationFromQuery({ page: '0', pageSize: '1000' })).toEqual({ limit: 100, offset: 0 });
  });

  it('validateCpf checks length, repetition and verifier digits', () => {
    expect(validateCpf('52998224725')).toBe(true);
    expect(validateCpf('123')).toBe(false);
    expect(validateCpf('00000000000')).toBe(false);
  });
});
