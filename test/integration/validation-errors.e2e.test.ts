import request from 'supertest';
import { createApp, type AppServices } from '../../src/app.js';

const baseServices: AppServices = {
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
    listGlobalPending: () => Promise.reject(new Error('not used'))
  },
  documentService: {
    submitDocument: () => Promise.reject(new Error('not used'))
  }
};

describe('HTTP validation errors', () => {
  it('GET /employees/:id returns 400 for invalid UUID', async () => {
    const app = createApp(baseServices);
    const res = await request(app).get('/employees/not-a-uuid');
    expect(res.status).toBe(400);
    const body1 = res.body as unknown as { code: string };
    expect(body1.code).toBe('bad_request');
  });

  it('POST /employees/:id/documents returns 400 for missing documentTypeId', async () => {
    const app = createApp(baseServices);
    const res = await request(app)
      .post('/employees/11111111-1111-1111-1111-111111111111/documents')
      .send({});
    expect(res.status).toBe(400);
    const body2 = res.body as unknown as { code: string };
    expect(body2.code).toBe('bad_request');
  });

  it('GET /pending-documents returns 400 for invalid UUID filter', async () => {
    const app = createApp(baseServices);
    const res = await request(app).get('/pending-documents?employeeId=not-a-uuid&limit=10&offset=0');
    expect(res.status).toBe(400);
    const body3 = res.body as unknown as { code: string };
    expect(body3.code).toBe('bad_request');
  });

  it('POST /employees/:id/requirements returns 400 for invalid add[] UUID', async () => {
    const app = createApp(baseServices);
    const res = await request(app)
      .post('/employees/11111111-1111-1111-1111-111111111111/requirements')
      .send({ add: ['not-a-uuid'] });
    expect(res.status).toBe(400);
    const body4 = res.body as unknown as { code: string };
    expect(body4.code).toBe('bad_request');
  });
});
