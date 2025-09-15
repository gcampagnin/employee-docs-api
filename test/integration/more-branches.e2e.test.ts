import request from 'supertest';
import { createApp, type AppServices } from '../../src/app.js';

describe('HTTP branch coverage extras', () => {
  it('GET /document-types without active param', async () => {
    const services: AppServices = {
      employeeService: {
        createEmployee: () => Promise.reject(new Error('not used')),
        updateEmployee: () => Promise.reject(new Error('not used')),
        getEmployee: () => Promise.reject(new Error('not used')),
        listEmployees: () => Promise.reject(new Error('not used')),
        deleteEmployee: () => Promise.reject(new Error('not used'))
      },
      documentTypeService: {
        create: () => Promise.reject(new Error('not used')),
        update: () => Promise.reject(new Error('not used')),
        getById: () => Promise.reject(new Error('not used')),
        list: () => Promise.resolve([]),
        remove: () => Promise.reject(new Error('not used'))
      },
      requirementService: {
        updateRequirementsInBatch: () => Promise.reject(new Error('not used')),
        getEmployeeStatus: () => Promise.reject(new Error('not used')),
        listGlobalPending: () => Promise.reject(new Error('not used'))
      },
      documentService: { submitDocument: () => Promise.reject(new Error('not used')) }
    };
    const app = createApp(services);
    const res = await request(app).get('/document-types');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('PUT /employees/:id rejects invalid CPF with 422', async () => {
    const services: AppServices = {
      employeeService: {
        createEmployee: () => Promise.reject(new Error('not used')),
        updateEmployee: () => Promise.reject(new Error('should not be called')),
        getEmployee: () => Promise.reject(new Error('not used')),
        listEmployees: () => Promise.reject(new Error('not used')),
        deleteEmployee: () => Promise.reject(new Error('not used'))
      },
      documentTypeService: {
        create: () => Promise.reject(new Error('not used')),
        update: () => Promise.reject(new Error('not used')),
        getById: () => Promise.reject(new Error('not used')),
        list: () => Promise.reject(new Error('not used')),
        remove: () => Promise.reject(new Error('not used'))
      },
      requirementService: {
        updateRequirementsInBatch: () => Promise.reject(new Error('not used')),
        getEmployeeStatus: () => Promise.reject(new Error('not used')),
        listGlobalPending: () => Promise.reject(new Error('not used'))
      },
      documentService: { submitDocument: () => Promise.reject(new Error('not used')) }
    };
    const app = createApp(services);
    const res = await request(app)
      .put('/employees/11111111-1111-1111-1111-111111111111')
      .send({ documentCpf: '123' });
    expect(res.status).toBe(422);
    expect(res.body).toEqual({ code: 'unprocessable_entity', message: 'Invalid CPF' });
  });

  it('GET /pending-documents with both filters', async () => {
    const payload = {
      items: [
        {
          employeeId: '11111111-1111-1111-1111-111111111111',
          employeeName: 'Alice',
          documentTypeId: '22222222-2222-2222-2222-222222222222',
          documentTypeName: 'RG',
          hiredAt: new Date('2024-01-10T00:00:00.000Z')
        }
      ],
      page: 1,
      pageSize: 10,
      total: 1
    };
    const services: AppServices = {
      employeeService: {
        createEmployee: () => Promise.reject(new Error('not used')),
        updateEmployee: () => Promise.reject(new Error('not used')),
        getEmployee: () => Promise.reject(new Error('not used')),
        listEmployees: () => Promise.reject(new Error('not used')),
        deleteEmployee: () => Promise.reject(new Error('not used'))
      },
      documentTypeService: {
        create: () => Promise.reject(new Error('not used')),
        update: () => Promise.reject(new Error('not used')),
        getById: () => Promise.reject(new Error('not used')),
        list: () => Promise.reject(new Error('not used')),
        remove: () => Promise.reject(new Error('not used'))
      },
      requirementService: {
        updateRequirementsInBatch: () => Promise.reject(new Error('not used')),
        getEmployeeStatus: () => Promise.reject(new Error('not used')),
        listGlobalPending: () => Promise.resolve(payload)
      },
      documentService: { submitDocument: () => Promise.reject(new Error('not used')) }
    };
    const app = createApp(services);
    const res = await request(app)
      .get(
        '/pending-documents?employeeId=11111111-1111-1111-1111-111111111111&documentTypeId=22222222-2222-2222-2222-222222222222&limit=10&offset=0'
      );
    expect(res.status).toBe(200);
    const body = res.body as unknown as { total: number };
    expect(body.total).toBe(1);
  });
});
