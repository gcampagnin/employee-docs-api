import type { Document, UUID } from '../domain/types.js';

export interface CreateDocumentInput {
  readonly employeeId: UUID;
  readonly documentTypeId: UUID;
  readonly metadata?: Record<string, unknown>;
  readonly submittedAt?: Date;
}

export interface DocumentRepository {
  create(input: CreateDocumentInput): Promise<Document>;
  listByEmployee(employeeId: UUID): Promise<Document[]>;
}

