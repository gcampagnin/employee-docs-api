import { Router, type Request, type Response } from 'express';
import { asyncRoute } from './error-mapper.js';
import { parseBoolean, parseString, parseUUID } from './validators.js';
import type { DocumentTypeService } from '../services/document-type-service.js';

export function buildDocumentTypesRouter(deps: { documentTypeService: DocumentTypeService }): Router {
  const router = Router();
  const service = deps.documentTypeService;

  router.post(
    '/',
    asyncRoute(async (req: Request, res: Response) => {
      const name = parseString(req.body?.name, 'name');
      const created = await service.create({ name });
      res.status(201).json(created);
    })
  );

  router.get(
    '/',
    asyncRoute(async (req: Request, res: Response) => {
      const active = typeof req.query.active === 'string' ? parseBoolean(req.query.active, 'active') : undefined;
      const list = await service.list(active == null ? undefined : { active });
      res.status(200).json(list);
    })
  );

  router.put(
    '/:typeId',
    asyncRoute(async (req: Request, res: Response) => {
      const id = parseUUID(req.params.typeId, 'typeId');
      const patch: { name?: string; active?: boolean } = {};
      if (req.body?.name != null) patch.name = parseString(req.body.name, 'name');
      if (req.body?.active != null) patch.active = Boolean(req.body.active);
      const updated = await service.update(id, patch);
      res.status(200).json(updated);
    })
  );

  router.delete(
    '/:typeId',
    asyncRoute(async (req: Request, res: Response) => {
      const id = parseUUID(req.params.typeId, 'typeId');
      await service.remove(id);
      res.status(200).json({});
    })
  );

  return router;
}

