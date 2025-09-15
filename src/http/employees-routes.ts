import { Router, type Request, type Response } from 'express';
import { NotFoundError } from '../infra/http-error.js';
import { asyncRoute } from './error-mapper.js';
import { parseDate, parsePaginationFromQuery, parseString, parseUUID, validateCpf } from './validators.js';
import type { EmployeeServicePort } from './ports.js';
import { UnprocessableEntityError } from '../infra/http-error.js';

export function buildEmployeesRouter(deps: { employeeService: EmployeeServicePort }): Router {
  const router = Router();
  const service = deps.employeeService;

  router.post(
    '/',
    asyncRoute(async (req: Request, res: Response) => {
      const body = req.body as unknown as { name?: unknown; documentCpf?: unknown; hiredAt?: unknown };
      const name = parseString(body.name, 'name');
      const documentCpfRaw = parseString(body.documentCpf, 'documentCpf');
      if (!validateCpf(documentCpfRaw)) throw new UnprocessableEntityError('Invalid CPF');
      const hiredAt = parseDate(body.hiredAt, 'hiredAt');
      const created = await service.createEmployee({ name, documentCpf: documentCpfRaw, hiredAt });
      res.status(201).json(created);
    })
  );

  router.get(
    '/',
    asyncRoute(async (req: Request, res: Response) => {
      const { limit, offset } = parsePaginationFromQuery(req.query as Record<string, unknown>);
      const list = await service.listEmployees({ limit, offset });
      res.status(200).json(list);
    })
  );

  router.get(
    '/:employeeId',
    asyncRoute(async (req: Request, res: Response) => {
      const id = parseUUID(req.params.employeeId, 'employeeId');
      const found = await service.getEmployee(id);
      if (!found) throw new NotFoundError('Employee not found');
      res.status(200).json(found);
    })
  );

  router.put(
    '/:employeeId',
    asyncRoute(async (req: Request, res: Response) => {
      const id = parseUUID(req.params.employeeId, 'employeeId');
      const patch: { name?: string; documentCpf?: string; hiredAt?: Date } = {};
      const body = req.body as unknown as { name?: unknown; documentCpf?: unknown; hiredAt?: unknown };
      if (body.name != null) patch.name = parseString(body.name, 'name');
      if (body.documentCpf != null) {
        const cpf = parseString(body.documentCpf, 'documentCpf');
        if (!validateCpf(cpf)) throw new UnprocessableEntityError('Invalid CPF');
        patch.documentCpf = cpf;
      }
      if (body.hiredAt != null) patch.hiredAt = parseDate(body.hiredAt, 'hiredAt');
      const updated = await service.updateEmployee(id, patch);
      res.status(200).json(updated);
    })
  );

  router.delete(
    '/:employeeId',
    asyncRoute(async (req: Request, res: Response) => {
      const id = parseUUID(req.params.employeeId, 'employeeId');
      await service.deleteEmployee(id);
      res.status(200).json({});
    })
  );

  return router;
}
