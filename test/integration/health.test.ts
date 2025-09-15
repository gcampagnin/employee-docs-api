import request from 'supertest';
import { createApp, type AppServices } from '../../src/app.js';

describe('GET /health', () => {
  it('returns 200 with status ok', async () => {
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
        listGlobalPending: () => Promise.reject(new Error('not used'))
      },
      documentService: {
        submitDocument: () => Promise.reject(new Error('not used'))
      }
    };
    const app = createApp(services);
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
    expect(res.headers['content-type']).toMatch(/application\/json/);
  });
});
