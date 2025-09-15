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

describe('DocumentTypes HTTP', () => {
  it('POST /document-types creates type (201)', async () => {
    const created = {
      documentTypeId: '22222222-2222-2222-2222-222222222222',
      name: 'RG',
      active: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const services: AppServices = {
      ...baseServices,
      documentTypeService: { ...baseServices.documentTypeService, create: () => Promise.resolve(created) }
    };
    const app = createApp(services);
    const res = await request(app).post('/document-types').send({ name: 'RG' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ documentTypeId: created.documentTypeId, name: 'RG', active: true });
  });

  it('GET /document-types lists types (200)', async () => {
    const list = [
      {
        documentTypeId: '22222222-2222-2222-2222-222222222222',
        name: 'RG',
        active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    const services: AppServices = {
      ...baseServices,
      documentTypeService: { ...baseServices.documentTypeService, list: () => Promise.resolve(list) }
    };
    const app = createApp(services);
    const res = await request(app).get('/document-types?active=true');
    expect(res.status).toBe(200);
    const body = res.body as unknown as Array<{ documentTypeId: string; name: string }>;
    expect(body[0]).toMatchObject({ documentTypeId: list[0].documentTypeId, name: 'RG' });
  });

  it('PUT /document-types/:id updates type (200)', async () => {
    const updated = {
      documentTypeId: '22222222-2222-2222-2222-222222222222',
      name: 'RG Updated',
      active: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const services: AppServices = {
      ...baseServices,
      documentTypeService: { ...baseServices.documentTypeService, update: () => Promise.resolve(updated) }
    };
    const app = createApp(services);
    const res = await request(app)
      .put('/document-types/22222222-2222-2222-2222-222222222222')
      .send({ name: 'RG Updated' });
    expect(res.status).toBe(200);
    const body2 = res.body as unknown as { name: string };
    expect(body2.name).toBe('RG Updated');
  });

  it('DELETE /document-types/:id removes type (200)', async () => {
    const services: AppServices = {
      ...baseServices,
      documentTypeService: { ...baseServices.documentTypeService, remove: () => Promise.resolve(undefined) }
    };
    const app = createApp(services);
    const res = await request(app).delete('/document-types/22222222-2222-2222-2222-222222222222');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({});
  });
});
