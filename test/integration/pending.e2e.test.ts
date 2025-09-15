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

describe('Pending HTTP', () => {
  it('GET /pending-documents returns list (200)', async () => {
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
      pageSize: 20,
      total: 1
    };
    const services: AppServices = {
      ...baseServices,
      requirementService: { ...baseServices.requirementService, listGlobalPending: () => Promise.resolve(payload) }
    };
    const app = createApp(services);
    const res = await request(app).get('/pending-documents?limit=20&offset=0');
    expect(res.status).toBe(200);
    const body = res.body as unknown as { items: Array<{ employeeName: string; documentTypeName: string }>; total: number };
    expect(body.items[0]).toMatchObject({ employeeName: 'Alice', documentTypeName: 'RG' });
    expect(body.total).toBe(1);
  });
});
