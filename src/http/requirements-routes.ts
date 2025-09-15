import { Router, type Request, type Response } from 'express';
import { asyncRoute } from './error-mapper.js';
import { parseUUID } from './validators.js';
import type { RequirementService } from '../services/requirement-service.js';

export function buildRequirementsRouter(deps: { requirementService: RequirementService }): Router {
  const router = Router({ mergeParams: true });
  const service = deps.requirementService;

  router.post(
    '/:employeeId/requirements',
    asyncRoute(async (req: Request, res: Response) => {
      const employeeId = parseUUID(req.params.employeeId, 'employeeId');
      const add = Array.isArray(req.body?.add) ? (req.body.add as string[]).map((x) => parseUUID(x, 'add[]')) : [];
      const remove = Array.isArray(req.body?.remove)
        ? (req.body.remove as string[]).map((x) => parseUUID(x, 'remove[]'))
        : [];
      const status = await service.updateRequirementsInBatch({ employeeId, add, remove });
      res.status(200).json(status);
    })
  );

  router.get(
    '/:employeeId/status',
    asyncRoute(async (req: Request, res: Response) => {
      const employeeId = parseUUID(req.params.employeeId, 'employeeId');
      const status = await service.getEmployeeStatus(employeeId);
      res.status(200).json(status);
    })
  );

  return router;
}

