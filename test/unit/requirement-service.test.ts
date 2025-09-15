import { RequirementService } from '../../src/services/requirement-service.js';
import type { Employee, DocumentType } from '../../src/domain/types.js';
import { DomainError } from '../../src/domain/errors.js';

function makeEmployee(id: string): Employee {
  return {
    employeeId: id,
    name: 'John Doe',
    documentCpf: '12345678909',
    hiredAt: new Date('2024-01-01T00:00:00Z'),
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-01T00:00:00Z')
  };
}

function makeType(id: string, name = 'RG'): DocumentType {
  return {
    documentTypeId: id,
    name,
    active: true,
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-01T00:00:00Z')
  };
}

describe('RequirementService', () => {
  it('links and unlinks requirements in batch and returns status', async () => {
    const employee = makeEmployee('emp-1');
    const dtype1 = makeType('type-1', 'RG');
    const dtype2 = makeType('type-2', 'CPF');

    const repo = {
      add: jest.fn(async () => ({
        employeeDocumentRequirementId: 'edr-1',
        employeeId: employee.employeeId,
        documentTypeId: dtype1.documentTypeId,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date()
      })),
      remove: jest.fn(async () => undefined),
      find: jest.fn(async () => null),
      findByEmployee: jest.fn(async () => [
        {
          employeeDocumentRequirementId: 'edr-1',
          employeeId: employee.employeeId,
          documentTypeId: dtype1.documentTypeId,
          status: 'pending',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ]),
      markSubmitted: jest.fn(),
      updateStatus: jest.fn(),
      listPending: jest.fn()
    };
    const empRepo = {
      getById: jest.fn(async () => employee)
    } as any;
    const typeRepo = {
      getById: jest.fn(async (id: string) => (id === dtype1.documentTypeId ? dtype1 : id === dtype2.documentTypeId ? dtype2 : null))
    } as any;
    const uow = {
      inTransaction: async (fn: (repos: any) => Promise<any>) => fn({ requirement: repo })
    } as any;

    const service = new RequirementService({ requirementRepository: repo as any, employeeRepository: empRepo, documentTypeRepository: typeRepo as any, unitOfWork: uow });

    const result = await service.updateRequirementsInBatch({ employeeId: employee.employeeId, add: [dtype1.documentTypeId], remove: [dtype2.documentTypeId] });

    expect(repo.add).toHaveBeenCalledWith(employee.employeeId, dtype1.documentTypeId);
    expect(repo.remove).toHaveBeenCalledWith(employee.employeeId, dtype2.documentTypeId);
    expect(result.employee.employeeId).toBe(employee.employeeId);
    expect(result.pending).toEqual([{ documentTypeId: dtype1.documentTypeId, name: 'RG' }]);
  });

  it('throws when linking a non-existent type', async () => {
    const employee = makeEmployee('emp-1');
    const repo = {
      add: jest.fn(),
      remove: jest.fn(),
      find: jest.fn(),
      findByEmployee: jest.fn(async () => []),
      markSubmitted: jest.fn(),
      updateStatus: jest.fn(),
      listPending: jest.fn()
    };
    const empRepo = { getById: jest.fn(async () => employee) } as any;
    const typeRepo = { getById: jest.fn(async () => null) } as any;
    const uow = { inTransaction: async (fn: (repos: any) => Promise<any>) => fn({ requirement: repo }) } as any;

    const service = new RequirementService({ requirementRepository: repo as any, employeeRepository: empRepo, documentTypeRepository: typeRepo as any, unitOfWork: uow });

    await expect(service.updateRequirementsInBatch({ employeeId: employee.employeeId, add: ['missing-type'] })).rejects.toEqual(
      new DomainError('document_type_not_found', 'Document type not found')
    );
  });

  it('computes employee status with submitted and pending lists', async () => {
    const employee = makeEmployee('emp-1');
    const dtype1 = makeType('type-1', 'RG');
    const dtype2 = makeType('type-2', 'CPF');

    const repo = {
      findByEmployee: jest.fn(async () => [
        {
          employeeDocumentRequirementId: 'edr-1',
          employeeId: employee.employeeId,
          documentTypeId: dtype1.documentTypeId,
          status: 'submitted',
          submittedAt: new Date('2024-06-01T00:00:00Z'),
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          employeeDocumentRequirementId: 'edr-2',
          employeeId: employee.employeeId,
          documentTypeId: dtype2.documentTypeId,
          status: 'pending',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ])
    } as any;
    const empRepo = { getById: jest.fn(async () => employee) } as any;
    const typeRepo = {
      getById: jest.fn(async (id: string) => (id === dtype1.documentTypeId ? dtype1 : id === dtype2.documentTypeId ? dtype2 : null))
    } as any;

    const uow = { inTransaction: jest.fn() } as any;
    const service = new RequirementService({ requirementRepository: repo, employeeRepository: empRepo, documentTypeRepository: typeRepo, unitOfWork: uow });
    const status = await service.getEmployeeStatus(employee.employeeId);

    expect(status.submitted).toHaveLength(1);
    expect(status.submitted[0]).toEqual({ documentTypeId: dtype1.documentTypeId, name: 'RG', submittedAt: new Date('2024-06-01T00:00:00Z') });
    expect(status.pending).toHaveLength(1);
    expect(status.pending[0]).toEqual({ documentTypeId: dtype2.documentTypeId, name: 'CPF' });
  });
});

