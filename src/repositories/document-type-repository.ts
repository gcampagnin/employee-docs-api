import type { DocumentType, UUID } from '../domain/types.js';

export interface CreateDocumentTypeInput {
  readonly name: string;
}

export interface UpdateDocumentTypeInput {
  readonly name?: string;
  readonly active?: boolean;
}

export interface ListDocumentTypesParams {
  readonly active?: boolean;
}

export interface DocumentTypeRepository {
  create(input: CreateDocumentTypeInput): Promise<DocumentType>;
  update(documentTypeId: UUID, patch: UpdateDocumentTypeInput): Promise<DocumentType>;
  getById(documentTypeId: UUID): Promise<DocumentType | null>;
  getByName(name: string): Promise<DocumentType | null>;
  list(params?: ListDocumentTypesParams): Promise<DocumentType[]>;
  delete(documentTypeId: UUID): Promise<void>;
}

