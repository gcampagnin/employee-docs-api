import request from 'supertest';
import { createApp, type AppServices } from '../../src/app.js';

const baseServices: AppServices = {
  employeeService: {
    // default throwers to ensure only expected methods are called per test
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

describe('Employees HTTP', () => {
  it('POST /employees creates employee (201)', async () => {
    const created = {
      employeeId: '11111111-1111-1111-1111-111111111111',
      name: 'Alice',
      documentCpf: '52998224725',
      hiredAt: new Date('2024-01-10T00:00:00.000Z'),
      createdAt: new Date('2024-01-10T00:00:00.000Z'),
      updatedAt: new Date('2024-01-10T00:00:00.000Z')
    };
    const services: AppServices = {
      ...baseServices,
      employeeService: {
        ...baseServices.employeeService,
        createEmployee: () => Promise.resolve(created)
      }
    };
    const app = createApp(services);
    const res = await request(app)
      .post('/employees')
      .send({ name: 'Alice', documentCpf: '52998224725', hiredAt: '2024-01-10T00:00:00.000Z' });
    expect(res.status).toBe(201);
    const body = res.body as unknown as { employeeId: string; name: string; documentCpf: string };
    expect(body).toMatchObject({ employeeId: created.employeeId, name: 'Alice', documentCpf: '52998224725' });
  });

  it('POST /employees with invalid CPF returns 422', async () => {
    const services = baseServices;
    const app = createApp(services);
    const res = await request(app)
      .post('/employees')
      .send({ name: 'Bob', documentCpf: '123', hiredAt: '2024-01-10T00:00:00.000Z' });
    expect(res.status).toBe(422);
    const body2 = res.body as unknown as { code: string; message: string };
    expect(body2).toEqual({ code: 'unprocessable_entity', message: 'Invalid CPF' });
  });

  it('GET /employees lists employees (200)', async () => {
    const list = [
      {
        employeeId: '11111111-1111-1111-1111-111111111111',
        name: 'Alice',
        documentCpf: '52998224725',
        hiredAt: new Date('2024-01-10T00:00:00.000Z'),
        createdAt: new Date('2024-01-10T00:00:00.000Z'),
        updatedAt: new Date('2024-01-10T00:00:00.000Z')
      }
    ];
    const services: AppServices = {
      ...baseServices,
      employeeService: { ...baseServices.employeeService, listEmployees: () => Promise.resolve(list) }
    };
    const app = createApp(services);
    const res = await request(app).get('/employees?limit=10&offset=0');
    expect(res.status).toBe(200);
    const listBody = res.body as unknown as Array<{ employeeId: string; name: string }>;
    expect(Array.isArray(listBody)).toBe(true);
    expect(listBody[0]).toMatchObject({ employeeId: list[0].employeeId, name: 'Alice' });
  });

  it('GET /employees/:id returns 404 when missing', async () => {
    const services: AppServices = {
      ...baseServices,
      employeeService: { ...baseServices.employeeService, getEmployee: () => Promise.resolve(null) }
    };
    const app = createApp(services);
    const res = await request(app).get('/employees/11111111-1111-1111-1111-111111111111');
    expect(res.status).toBe(404);
    const nfBody = res.body as unknown as { code: string };
    expect(nfBody.code).toBe('not_found');
  });

  it('PUT /employees/:id updates employee (200)', async () => {
    const updated = {
      employeeId: '11111111-1111-1111-1111-111111111111',
      name: 'Alice Updated',
      documentCpf: '52998224725',
      hiredAt: new Date('2024-01-10T00:00:00.000Z'),
      createdAt: new Date('2024-01-10T00:00:00.000Z'),
      updatedAt: new Date('2024-01-11T00:00:00.000Z')
    };
    const services: AppServices = {
      ...baseServices,
      employeeService: { ...baseServices.employeeService, updateEmployee: () => Promise.resolve(updated) }
    };
    const app = createApp(services);
    const res = await request(app)
      .put('/employees/11111111-1111-1111-1111-111111111111')
      .send({ name: 'Alice Updated' });
    expect(res.status).toBe(200);
    const upBody = res.body as unknown as { name: string };
    expect(upBody.name).toBe('Alice Updated');
  });

  it('DELETE /employees/:id removes employee (200)', async () => {
    const services: AppServices = {
      ...baseServices,
      employeeService: { ...baseServices.employeeService, deleteEmployee: () => Promise.resolve(undefined) }
    };
    const app = createApp(services);
    const res = await request(app).delete('/employees/11111111-1111-1111-1111-111111111111');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({});
  });
});
