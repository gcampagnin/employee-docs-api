import { type NextFunction, type Request, type Response } from 'express';
import { logger } from '../infra/logger.js';
import { UnauthorizedError } from '../infra/http-error.js';

export type AuthMode = 'permissive' | 'strict';

export type AuthUser = {
  readonly sub?: string;
  readonly roles?: string[];
  readonly [key: string]: unknown;
};

function getAuthMode(): AuthMode {
  const v = String(process.env.AUTH_MODE || 'permissive').toLowerCase();
  return v === 'strict' ? 'strict' : 'permissive';
}

function parseBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header) return null;
  const m = /^Bearer\s+(.+)$/i.exec(header);
  return m && m[1] ? m[1] : null;
}

function base64UrlDecode(input: string): string {
  const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4));
  const base64 = input.replace(/-/g, '+').replace(/_/g, '/') + pad;
  return Buffer.from(base64, 'base64').toString('utf8');
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length < 2) return null;
  try {
    const json = base64UrlDecode(parts[1] || '');
    const obj = JSON.parse(json) as unknown;
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) return obj as Record<string, unknown>;
    return null;
  } catch {
    return null;
  }
}

export function auth() {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const mode = getAuthMode();
    const token = parseBearerToken(req);
    if (!token) {
      if (mode === 'strict') return next(new UnauthorizedError('Missing Authorization header'));
      logger.debug({ event: 'auth_missing_token' });
      return next();
    }
    const payload = decodeJwtPayload(token);
    if (!payload) {
      if (mode === 'strict') return next(new UnauthorizedError('Invalid token'));
      logger.debug({ event: 'auth_invalid_token' });
      return next();
    }
    // Attach user claims; not verified here (stub)
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore — augmented via src/types/express.d.ts
    req.user = payload as AuthUser;
    return next();
  };
}
