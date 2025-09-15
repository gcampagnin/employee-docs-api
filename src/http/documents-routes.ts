import { Router, type Request, type Response } from 'express';
import { asyncRoute } from './error-mapper.js';
import { parseJsonObject, parseString, parseUUID } from './validators.js';
import type { DocumentServicePort } from './ports.js';

export function buildDocumentsRouter(deps: { documentService: DocumentServicePort }): Router {
  const router = Router({ mergeParams: true });
  const service = deps.documentService;

  router.post(
    '/:employeeId/documents',
    asyncRoute(async (req: Request, res: Response) => {
      const employeeId = parseUUID(req.params.employeeId, 'employeeId');
      const body = req.body as unknown as { documentTypeId?: unknown; metadata?: unknown };
      const documentTypeId = parseUUID(parseString(body.documentTypeId, 'documentTypeId'), 'documentTypeId');
      const metadata = parseJsonObject(body.metadata, 'metadata');
      const input: { employeeId: string; documentTypeId: string; metadata?: Record<string, unknown> } = {
        employeeId,
        documentTypeId
      };
      if (metadata !== undefined) input.metadata = metadata;
      const result = await service.submitDocument(input);
      res.status(200).json(result);
    })
  );

  return router;
}
