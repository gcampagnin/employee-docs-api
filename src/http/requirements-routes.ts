import { Router, type Request, type Response } from 'express';
import { asyncRoute } from './error-mapper.js';
import { parseUUID } from './validators.js';
import type { RequirementServicePort } from './ports.js';

export function buildRequirementsRouter(deps: { requirementService: RequirementServicePort }): Router {
  const router = Router({ mergeParams: true });
  const service = deps.requirementService;

  router.post(
    '/:employeeId/requirements',
    asyncRoute(async (req: Request, res: Response) => {
      const employeeId = parseUUID(req.params.employeeId, 'employeeId');
      const body = req.body as unknown as { add?: unknown; remove?: unknown };
      const add = Array.isArray(body.add) ? body.add.map((x) => parseUUID(String(x), 'add[]')) : [];
      const remove = Array.isArray(body.remove) ? body.remove.map((x) => parseUUID(String(x), 'remove[]')) : [];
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
