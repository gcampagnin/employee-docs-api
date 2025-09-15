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

describe('Requirements + Documents HTTP', () => {
  it('POST /employees/:id/requirements returns status (200)', async () => {
    const status = {
      employee: {
        employeeId: '11111111-1111-1111-1111-111111111111',
        name: 'Alice',
        documentCpf: '52998224725',
        hiredAt: new Date('2024-01-10T00:00:00.000Z'),
        createdAt: new Date('2024-01-10T00:00:00.000Z'),
        updatedAt: new Date('2024-01-10T00:00:00.000Z')
      },
      submitted: [],
      pending: [{ documentTypeId: '22222222-2222-2222-2222-222222222222', name: 'RG' }]
    };
    const services: AppServices = {
      ...baseServices,
      requirementService: { ...baseServices.requirementService, updateRequirementsInBatch: () => Promise.resolve(status) }
    };
    const app = createApp(services);
    const res = await request(app)
      .post('/employees/11111111-1111-1111-1111-111111111111/requirements')
      .send({ add: ['22222222-2222-2222-2222-222222222222'] });
    expect(res.status).toBe(200);
    const body = res.body as unknown as { pending: Array<{ name: string }>; submitted: Array<{ name: string }>; requirement?: unknown; document?: unknown };
    expect(body.pending[0]).toMatchObject({ name: 'RG' });
  });

  it('GET /employees/:id/status returns status (200)', async () => {
    const status = {
      employee: {
        employeeId: '11111111-1111-1111-1111-111111111111',
        name: 'Alice',
        documentCpf: '52998224725',
        hiredAt: new Date('2024-01-10T00:00:00.000Z'),
        createdAt: new Date('2024-01-10T00:00:00.000Z'),
        updatedAt: new Date('2024-01-10T00:00:00.000Z')
      },
      submitted: [
        {
          documentTypeId: '22222222-2222-2222-2222-222222222222',
          name: 'RG',
          submittedAt: new Date('2024-02-01T00:00:00.000Z')
        }
      ],
      pending: []
    };
    const services: AppServices = {
      ...baseServices,
      requirementService: { ...baseServices.requirementService, getEmployeeStatus: () => Promise.resolve(status) }
    };
    const app = createApp(services);
    const res = await request(app).get('/employees/11111111-1111-1111-1111-111111111111/status');
    expect(res.status).toBe(200);
    const body2 = res.body as unknown as { submitted: Array<{ name: string }> };
    expect(body2.submitted[0]).toMatchObject({ name: 'RG' });
  });

  it('POST /employees/:id/documents submits and returns requirement/document (200)', async () => {
    const payload = {
      requirement: {
        employeeDocumentRequirementId: 'edr-1',
        employeeId: '11111111-1111-1111-1111-111111111111',
        documentTypeId: '22222222-2222-2222-2222-222222222222',
        status: 'submitted',
        submittedAt: new Date('2024-02-01T00:00:00.000Z'),
        createdAt: new Date('2024-01-10T00:00:00.000Z'),
        updatedAt: new Date('2024-02-01T00:00:00.000Z')
      },
      document: {
        documentId: 'doc-1',
        employeeId: '11111111-1111-1111-1111-111111111111',
        documentTypeId: '22222222-2222-2222-2222-222222222222',
        metadata: { filename: 'rg' },
        submittedAt: new Date('2024-02-01T00:00:00.000Z'),
        createdAt: new Date('2024-02-01T00:00:00.000Z'),
        updatedAt: new Date('2024-02-01T00:00:00.000Z')
      }
    };
    const services: AppServices = {
      ...baseServices,
      documentService: { ...baseServices.documentService, submitDocument: () => Promise.resolve(payload) }
    };
    const app = createApp(services);
    const res = await request(app)
      .post('/employees/11111111-1111-1111-1111-111111111111/documents')
      .send({ documentTypeId: '22222222-2222-2222-2222-222222222222', metadata: { filename: 'rg' } });
    expect(res.status).toBe(200);
    const body3 = res.body as unknown as { requirement: { status: string }; document: { metadata: Record<string, unknown> } };
    expect(body3.requirement.status).toBe('submitted');
    expect(body3.document.metadata).toEqual({ filename: 'rg' });
  });
});
