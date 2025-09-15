import { Router, type Request, type Response } from 'express';
import { asyncRoute } from './error-mapper.js';
import { parsePaginationFromQuery, parseUUID } from './validators.js';
import type { RequirementService } from '../services/requirement-service.js';

export function buildPendingRouter(deps: { requirementService: RequirementService }): Router {
  const router = Router();
  const service = deps.requirementService;

  router.get(
    '/',
    asyncRoute(async (req: Request, res: Response) => {
      const { limit, offset } = parsePaginationFromQuery(req.query as Record<string, unknown>);
      const employeeId = typeof req.query.employeeId === 'string' ? parseUUID(req.query.employeeId, 'employeeId') : undefined;
      const documentTypeId =
        typeof req.query.documentTypeId === 'string' ? parseUUID(req.query.documentTypeId, 'documentTypeId') : undefined;
      const result = await service.listGlobalPending({ employeeId, documentTypeId, limit, offset });
      res.status(200).json(result);
    })
  );

  return router;
}

