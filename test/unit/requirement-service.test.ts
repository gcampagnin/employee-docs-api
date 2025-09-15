import { jest } from '@jest/globals';
import { RequirementService } from '../../src/services/requirement-service.js';
import type { Employee, DocumentType } from '../../src/domain/types.js';
import { DomainError } from '../../src/domain/errors.js';
import type { RequirementRepository } from '../../src/repositories/requirement-repository.js';
import type { EmployeeRepository } from '../../src/repositories/employee-repository.js';
import type { DocumentTypeRepository } from '../../src/repositories/document-type-repository.js';
import type { UnitOfWork, Repositories } from '../../src/repositories/unit-of-work.js';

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

    const repo: RequirementRepository = {
      add: jest.fn(() => Promise.resolve({
        employeeDocumentRequirementId: 'edr-1',
        employeeId: employee.employeeId,
        documentTypeId: dtype1.documentTypeId,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date()
      })),
      remove: jest.fn(() => Promise.resolve(undefined)),
      find: jest.fn(() => Promise.resolve(null)),
      findByEmployee: jest.fn(() => Promise.resolve([
        {
          employeeDocumentRequirementId: 'edr-1',
          employeeId: employee.employeeId,
          documentTypeId: dtype1.documentTypeId,
          status: 'pending',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ])),
      markSubmitted: jest.fn(() => Promise.reject(new Error('not used'))),
      updateStatus: jest.fn(() => Promise.reject(new Error('not used'))),
      listPending: jest.fn(() => Promise.reject(new Error('not used')))
    };
    const empRepo: EmployeeRepository = {
      create: () => Promise.reject(new Error('not used')),
      update: () => Promise.reject(new Error('not used')),
      getById: () => Promise.resolve(employee),
      getByCpf: () => Promise.reject(new Error('not used')),
      list: () => Promise.reject(new Error('not used')),
      delete: () => Promise.reject(new Error('not used'))
    };
    const typeRepo: DocumentTypeRepository = {
      create: () => Promise.reject(new Error('not used')),
      update: () => Promise.reject(new Error('not used')),
      getById: (id: string) => Promise.resolve(id === dtype1.documentTypeId ? dtype1 : id === dtype2.documentTypeId ? dtype2 : null),
      getByName: () => Promise.reject(new Error('not used')),
      list: () => Promise.reject(new Error('not used')),
      delete: () => Promise.reject(new Error('not used'))
    };
    const uow: UnitOfWork = {
      inTransaction: <T>(fn: (repos: Repositories) => Promise<T>): Promise<T> =>
        fn({ employee: empRepo, documentType: typeRepo, requirement: repo, document: {
          create: () => Promise.reject(new Error('not used')),
          listByEmployee: () => Promise.reject(new Error('not used'))
        } })
    };

    const service = new RequirementService({ requirementRepository: repo, employeeRepository: empRepo, documentTypeRepository: typeRepo, unitOfWork: uow });

    const result = await service.updateRequirementsInBatch({ employeeId: employee.employeeId, add: [dtype1.documentTypeId], remove: [dtype2.documentTypeId] });

    const addCalls = (repo.add as unknown as jest.Mock).mock.calls;
    expect(addCalls[0]).toEqual([employee.employeeId, dtype1.documentTypeId]);
    const removeCalls = (repo.remove as unknown as jest.Mock).mock.calls;
    expect(removeCalls[0]).toEqual([employee.employeeId, dtype2.documentTypeId]);
    expect(result.employee.employeeId).toBe(employee.employeeId);
    expect(result.pending).toEqual([{ documentTypeId: dtype1.documentTypeId, name: 'RG' }]);
  });

  it('throws when linking a non-existent type', async () => {
    const employee = makeEmployee('emp-1');
    const repo: RequirementRepository = {
      add: jest.fn(() => Promise.reject(new Error('not used'))),
      remove: jest.fn(() => Promise.resolve(undefined)),
      find: jest.fn(() => Promise.resolve(null)),
      findByEmployee: jest.fn(() => Promise.resolve([])),
      markSubmitted: jest.fn(() => Promise.reject(new Error('not used'))),
      updateStatus: jest.fn(() => Promise.reject(new Error('not used'))),
      listPending: jest.fn(() => Promise.reject(new Error('not used')))
    };
    const empRepo: EmployeeRepository = {
      create: () => Promise.reject(new Error('not used')),
      update: () => Promise.reject(new Error('not used')),
      getById: () => Promise.resolve(employee),
      getByCpf: () => Promise.reject(new Error('not used')),
      list: () => Promise.reject(new Error('not used')),
      delete: () => Promise.reject(new Error('not used'))
    };
    const typeRepo: DocumentTypeRepository = {
      create: () => Promise.reject(new Error('not used')),
      update: () => Promise.reject(new Error('not used')),
      getById: () => Promise.resolve(null),
      getByName: () => Promise.reject(new Error('not used')),
      list: () => Promise.reject(new Error('not used')),
      delete: () => Promise.reject(new Error('not used'))
    };
    const uow: UnitOfWork = {
      inTransaction: <T>(fn: (repos: Repositories) => Promise<T>): Promise<T> =>
        fn({ employee: empRepo, documentType: typeRepo, requirement: repo, document: {
          create: () => Promise.reject(new Error('not used')),
          listByEmployee: () => Promise.reject(new Error('not used'))
        } })
    };

    const service = new RequirementService({ requirementRepository: repo, employeeRepository: empRepo, documentTypeRepository: typeRepo, unitOfWork: uow });

    await expect(service.updateRequirementsInBatch({ employeeId: employee.employeeId, add: ['missing-type'] })).rejects.toEqual(
      new DomainError('document_type_not_found', 'Document type not found')
    );
  });

  it('computes employee status with submitted and pending lists', async () => {
    const employee = makeEmployee('emp-1');
    const dtype1 = makeType('type-1', 'RG');
    const dtype2 = makeType('type-2', 'CPF');

    const repo: RequirementRepository = {
      add: () => Promise.reject(new Error('not used')),
      remove: () => Promise.resolve(undefined),
      find: () => Promise.resolve(null),
      findByEmployee: jest.fn(() => Promise.resolve([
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
      ])),
      markSubmitted: () => Promise.reject(new Error('not used')),
      updateStatus: () => Promise.reject(new Error('not used')),
      listPending: () => Promise.reject(new Error('not used'))
    };
    const empRepo: EmployeeRepository = {
      create: () => Promise.reject(new Error('not used')),
      update: () => Promise.reject(new Error('not used')),
      getById: () => Promise.resolve(employee),
      getByCpf: () => Promise.reject(new Error('not used')),
      list: () => Promise.reject(new Error('not used')),
      delete: () => Promise.reject(new Error('not used'))
    };
    const typeRepo: DocumentTypeRepository = {
      create: () => Promise.reject(new Error('not used')),
      update: () => Promise.reject(new Error('not used')),
      getById: (id: string) => Promise.resolve(id === dtype1.documentTypeId ? dtype1 : id === dtype2.documentTypeId ? dtype2 : null),
      getByName: () => Promise.reject(new Error('not used')),
      list: () => Promise.reject(new Error('not used')),
      delete: () => Promise.reject(new Error('not used'))
    };
    const uow: UnitOfWork = { inTransaction: <T>(fn: (repos: Repositories) => Promise<T>) => fn({ employee: empRepo, documentType: typeRepo, requirement: repo, document: {
      create: () => Promise.reject(new Error('not used')),
      listByEmployee: () => Promise.reject(new Error('not used'))
    } }) };
    const service = new RequirementService({ requirementRepository: repo, employeeRepository: empRepo, documentTypeRepository: typeRepo, unitOfWork: uow });
    const status = await service.getEmployeeStatus(employee.employeeId);

    expect(status.submitted).toHaveLength(1);
    expect(status.submitted[0]).toEqual({ documentTypeId: dtype1.documentTypeId, name: 'RG', submittedAt: new Date('2024-06-01T00:00:00Z') });
    expect(status.pending).toHaveLength(1);
    expect(status.pending[0]).toEqual({ documentTypeId: dtype2.documentTypeId, name: 'CPF' });
  });
});
