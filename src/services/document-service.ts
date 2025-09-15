import type { Document, EmployeeDocumentRequirement, UUID } from '../domain/types.js';
import { DomainError } from '../domain/errors.js';
import type { DocumentRepository } from '../repositories/document-repository.js';
import type { RequirementRepository } from '../repositories/requirement-repository.js';
import type { UnitOfWork } from '../repositories/unit-of-work.js';

export interface SubmitDocumentInput {
  readonly employeeId: UUID;
  readonly documentTypeId: UUID;
  readonly metadata?: Record<string, unknown>;
}

export class DocumentService {
  private readonly docRepo: DocumentRepository;
  private readonly reqRepo: RequirementRepository;
  private readonly uow: UnitOfWork;

  constructor(deps: {
    documentRepository: DocumentRepository;
    requirementRepository: RequirementRepository;
    unitOfWork: UnitOfWork;
  }) {
    this.docRepo = deps.documentRepository;
    this.reqRepo = deps.requirementRepository;
    this.uow = deps.unitOfWork;
  }

  async submitDocument(input: SubmitDocumentInput): Promise<{
    requirement: EmployeeDocumentRequirement;
    document: Document;
  }> {
    const requirement = await this.reqRepo.find(input.employeeId, input.documentTypeId);
    if (!requirement) {
      throw new DomainError('requirement_not_linked', 'Document type is not linked to employee');
    }

    return this.uow.inTransaction(async ({ document, requirement: req }) => {
      const createInput: { employeeId: string; documentTypeId: string; metadata?: Record<string, unknown> } = {
        employeeId: input.employeeId,
        documentTypeId: input.documentTypeId
      };
      if (input.metadata !== undefined) createInput.metadata = input.metadata;
      const created = await document.create(createInput);
      const updatedReq = await req.markSubmitted(
        input.employeeId,
        input.documentTypeId,
        created.submittedAt
      );
      return { requirement: updatedReq, document: created };
    });
  }
}
