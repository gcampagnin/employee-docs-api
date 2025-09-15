import { DocumentService } from '../../src/services/document-service.js';
import { DomainError } from '../../src/domain/errors.js';
import type { Document, EmployeeDocumentRequirement } from '../../src/domain/types.js';

describe('DocumentService', () => {
  it('throws bad request when requirement does not exist (not linked)', async () => {
    const docRepo = { create: jest.fn() } as any;
    const reqRepo = { find: jest.fn(async () => null) } as any;
    const uow = { inTransaction: jest.fn() } as any;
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

    const docRepo = { create: jest.fn(async () => createdDoc) } as any;
    const reqRepo = {
      find: jest.fn(async () => ({
        employeeDocumentRequirementId: 'edr-1',
        employeeId: 'emp-1',
        documentTypeId: 'type-1',
        status: 'pending',
        createdAt: new Date('2024-04-01T00:00:00Z'),
        updatedAt: new Date('2024-04-01T00:00:00Z')
      })),
      markSubmitted: jest.fn(async () => updatedReq)
    } as any;
    const uow = {
      inTransaction: async (fn: (repos: any) => Promise<any>) => fn({ document: docRepo, requirement: reqRepo })
    } as any;
    const service = new DocumentService({ documentRepository: docRepo, requirementRepository: reqRepo, unitOfWork: uow });

    const result = await service.submitDocument({ employeeId: 'emp-1', documentTypeId: 'type-1', metadata: { filename: 'cpf' } });

    expect(docRepo.create).toHaveBeenCalledWith({ employeeId: 'emp-1', documentTypeId: 'type-1', metadata: { filename: 'cpf' } });
    expect(reqRepo.markSubmitted).toHaveBeenCalledWith('emp-1', 'type-1', createdDoc.submittedAt);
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
    const docRepo = { create: jest.fn(async () => createdDoc) } as any;
    const reqRepo = {
      find: jest.fn(async () => prevReq),
      markSubmitted: jest.fn(async () => updatedReq)
    } as any;
    const uow = { inTransaction: async (fn: (repos: any) => Promise<any>) => fn({ document: docRepo, requirement: reqRepo }) } as any;
    const service = new DocumentService({ documentRepository: docRepo, requirementRepository: reqRepo, unitOfWork: uow });
    const result = await service.submitDocument({ employeeId: 'emp-1', documentTypeId: 'type-1', metadata: { filename: 'cpf-new' } });
    expect(result.requirement.submittedAt).toEqual(new Date('2024-06-01T00:00:00Z'));
  });
});
