import { Router, type Request, type Response } from 'express';
import { asyncRoute } from './error-mapper.js';
import { parseJsonObject, parseString, parseUUID } from './validators.js';
import type { DocumentService } from '../services/document-service.js';

export function buildDocumentsRouter(deps: { documentService: DocumentService }): Router {
  const router = Router({ mergeParams: true });
  const service = deps.documentService;

  router.post(
    '/:employeeId/documents',
    asyncRoute(async (req: Request, res: Response) => {
      const employeeId = parseUUID(req.params.employeeId, 'employeeId');
      const documentTypeId = parseUUID(parseString(req.body?.documentTypeId, 'documentTypeId'), 'documentTypeId');
      const metadata = parseJsonObject(req.body?.metadata, 'metadata');
      const result = await service.submitDocument({ employeeId, documentTypeId, metadata });
      res.status(200).json(result);
    })
  );

  return router;
}

