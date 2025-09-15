import { jest } from '@jest/globals';
import { DocumentService } from '../../src/services/document-service.js';
import { DomainError } from '../../src/domain/errors.js';
import type { Document, EmployeeDocumentRequirement } from '../../src/domain/types.js';
import type { DocumentRepository } from '../../src/repositories/document-repository.js';
import type { RequirementRepository } from '../../src/repositories/requirement-repository.js';
import type { UnitOfWork, Repositories } from '../../src/repositories/unit-of-work.js';

describe('DocumentService', () => {
  it('throws bad request when requirement does not exist (not linked)', async () => {
    const docRepo: DocumentRepository = {
      create: () => Promise.reject(new Error('not used')),
      listByEmployee: () => Promise.reject(new Error('not used'))
    };
    const reqRepo: RequirementRepository = {
      add: () => Promise.reject(new Error('not used')),
      remove: () => Promise.resolve(undefined),
      find: () => Promise.resolve(null),
      findByEmployee: () => Promise.reject(new Error('not used')),
      markSubmitted: () => Promise.reject(new Error('not used')),
      updateStatus: () => Promise.reject(new Error('not used')),
      listPending: () => Promise.reject(new Error('not used'))
    };
    const uow: UnitOfWork = { inTransaction: () => Promise.reject(new Error('not used')) };
    const service = new DocumentService({ documentRepository: docRepo, requirementRepository: reqRepo, unitOfWork: uow });
    await expect(
      service.submitDocument({ employeeId: 'emp-1', documentTypeId: 'type-1', metadata: { filename: 'x' } })
    ).rejects.toEqual(new DomainError('requirement_not_linked', 'Document type is not linked to employee'));
  });

  it('creates document and marks requirement as submitted', async () => {
    const createdDoc: Document = {
      documentId: 'doc-1',
      employeeId: 'emp-1',
      documentTypeId: 'type-1',
      metadata: { filename: 'cpf' },
      submittedAt: new Date('2024-05-01T00:00:00Z'),
      createdAt: new Date('2024-05-01T00:00:00Z'),
      updatedAt: new Date('2024-05-01T00:00:00Z')
    };
    const updatedReq: EmployeeDocumentRequirement = {
      employeeDocumentRequirementId: 'edr-1',
      employeeId: 'emp-1',
      documentTypeId: 'type-1',
      status: 'submitted',
      submittedAt: createdDoc.submittedAt,
      createdAt: new Date('2024-04-01T00:00:00Z'),
      updatedAt: new Date('2024-05-01T00:00:00Z')
    };

    const docRepo: jest.Mocked<DocumentRepository> = {
      create: jest.fn(() => Promise.resolve(createdDoc)),
      listByEmployee: jest.fn(() => Promise.reject(new Error('not used')))
    } as unknown as jest.Mocked<DocumentRepository>;
    const reqRepo: jest.Mocked<RequirementRepository> = {
      add: () => Promise.reject(new Error('not used')),
      remove: () => Promise.resolve(undefined),
      find: jest.fn(() => Promise.resolve({
        employeeDocumentRequirementId: 'edr-1',
        employeeId: 'emp-1',
        documentTypeId: 'type-1',
        status: 'pending',
        createdAt: new Date('2024-04-01T00:00:00Z'),
        updatedAt: new Date('2024-04-01T00:00:00Z')
      })),
      findByEmployee: () => Promise.reject(new Error('not used')),
      markSubmitted: jest.fn(() => Promise.resolve(updatedReq)),
      updateStatus: () => Promise.reject(new Error('not used')),
      listPending: () => Promise.reject(new Error('not used'))
    } as unknown as jest.Mocked<RequirementRepository>;
    const uow: UnitOfWork = {
      inTransaction: <T>(fn: (repos: Repositories) => Promise<T>) => fn({
        employee: {
          create: () => Promise.reject(new Error('not used')),
          update: () => Promise.reject(new Error('not used')),
          getById: () => Promise.reject(new Error('not used')),
          getByCpf: () => Promise.reject(new Error('not used')),
          list: () => Promise.reject(new Error('not used')),
          delete: () => Promise.reject(new Error('not used'))
        },
        documentType: {
          create: () => Promise.reject(new Error('not used')),
          update: () => Promise.reject(new Error('not used')),
          getById: () => Promise.reject(new Error('not used')),
          getByName: () => Promise.reject(new Error('not used')),
          list: () => Promise.reject(new Error('not used')),
          delete: () => Promise.reject(new Error('not used'))
        },
        requirement: reqRepo,
        document: docRepo
      })
    };
    const service = new DocumentService({ documentRepository: docRepo, requirementRepository: reqRepo, unitOfWork: uow });

    const result = await service.submitDocument({ employeeId: 'emp-1', documentTypeId: 'type-1', metadata: { filename: 'cpf' } });

    const createCalls = (docRepo.create as unknown as jest.Mock).mock.calls;
    expect(createCalls[0][0]).toEqual({ employeeId: 'emp-1', documentTypeId: 'type-1', metadata: { filename: 'cpf' } });
    const markCalls = (reqRepo.markSubmitted as unknown as jest.Mock).mock.calls;
    expect(markCalls[0]).toEqual(['emp-1', 'type-1', createdDoc.submittedAt]);
    expect(result).toEqual({ requirement: updatedReq, document: createdDoc });
  });

  it('allows resubmission when requirement is already submitted (updates timestamp)', async () => {
    const createdDoc: Document = {
      documentId: 'doc-2',
      employeeId: 'emp-1',
      documentTypeId: 'type-1',
      metadata: { filename: 'cpf-new' },
      submittedAt: new Date('2024-06-01T00:00:00Z'),
      createdAt: new Date('2024-06-01T00:00:00Z'),
      updatedAt: new Date('2024-06-01T00:00:00Z')
    };
    const prevReq: EmployeeDocumentRequirement = {
      employeeDocumentRequirementId: 'edr-1',
      employeeId: 'emp-1',
      documentTypeId: 'type-1',
      status: 'submitted',
      submittedAt: new Date('2024-05-01T00:00:00Z'),
      createdAt: new Date('2024-04-01T00:00:00Z'),
      updatedAt: new Date('2024-05-01T00:00:00Z')
    };
    const updatedReq: EmployeeDocumentRequirement = {
      ...prevReq,
      submittedAt: createdDoc.submittedAt,
      updatedAt: createdDoc.updatedAt
    };
    const docRepo: jest.Mocked<DocumentRepository> = { create: jest.fn(() => Promise.resolve(createdDoc)), listByEmployee: jest.fn(() => Promise.reject(new Error('not used'))) } as unknown as jest.Mocked<DocumentRepository>;
    const reqRepo: jest.Mocked<RequirementRepository> = {
      add: () => Promise.reject(new Error('not used')),
      remove: () => Promise.resolve(undefined),
      find: jest.fn(() => Promise.resolve(prevReq)),
      findByEmployee: () => Promise.reject(new Error('not used')),
      markSubmitted: jest.fn(() => Promise.resolve(updatedReq)),
      updateStatus: () => Promise.reject(new Error('not used')),
      listPending: () => Promise.reject(new Error('not used'))
    } as unknown as jest.Mocked<RequirementRepository>;
    const uow: UnitOfWork = { inTransaction: <T>(fn: (repos: Repositories) => Promise<T>) => fn({
      employee: {
        create: () => Promise.reject(new Error('not used')),
        update: () => Promise.reject(new Error('not used')),
        getById: () => Promise.reject(new Error('not used')),
        getByCpf: () => Promise.reject(new Error('not used')),
        list: () => Promise.reject(new Error('not used')),
        delete: () => Promise.reject(new Error('not used'))
      },
      documentType: {
        create: () => Promise.reject(new Error('not used')),
        update: () => Promise.reject(new Error('not used')),
        getById: () => Promise.reject(new Error('not used')),
        getByName: () => Promise.reject(new Error('not used')),
        list: () => Promise.reject(new Error('not used')),
        delete: () => Promise.reject(new Error('not used'))
      },
      requirement: reqRepo,
      document: docRepo
    }) };
    const service = new DocumentService({ documentRepository: docRepo, requirementRepository: reqRepo, unitOfWork: uow });
    const result = await service.submitDocument({ employeeId: 'emp-1', documentTypeId: 'type-1', metadata: { filename: 'cpf-new' } });
    expect(result.requirement.submittedAt).toEqual(new Date('2024-06-01T00:00:00Z'));
  });
});
