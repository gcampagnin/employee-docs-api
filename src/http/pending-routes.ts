import { Router, type Request, type Response } from 'express';
import { asyncRoute } from './error-mapper.js';
import { parsePaginationFromQuery, parseUUID } from './validators.js';
import type { RequirementServicePort } from './ports.js';

export function buildPendingRouter(deps: { requirementService: RequirementServicePort }): Router {
  const router = Router();
  const service = deps.requirementService;

  router.get(
    '/',
    asyncRoute(async (req: Request, res: Response) => {
      const { limit, offset } = parsePaginationFromQuery(req.query as Record<string, unknown>);
      const employeeId = typeof req.query.employeeId === 'string' ? parseUUID(req.query.employeeId, 'employeeId') : undefined;
      const documentTypeId =
        typeof req.query.documentTypeId === 'string' ? parseUUID(req.query.documentTypeId, 'documentTypeId') : undefined;
      const params: { limit: number; offset: number; employeeId?: string; documentTypeId?: string } = { limit, offset };
      if (employeeId !== undefined) params.employeeId = employeeId;
      if (documentTypeId !== undefined) params.documentTypeId = documentTypeId;
      const result = await service.listGlobalPending(params);
      res.status(200).json(result);
    })
  );

  return router;
}
