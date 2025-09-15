import type { DocumentType, UUID } from '../domain/types.js';
import { DomainError } from '../domain/errors.js';
import type {
  CreateDocumentTypeInput,
  DocumentTypeRepository,
  ListDocumentTypesParams,
  UpdateDocumentTypeInput
} from '../repositories/document-type-repository.js';

export class DocumentTypeService {
  private readonly repo: DocumentTypeRepository;

  constructor(deps: { documentTypeRepository: DocumentTypeRepository }) {
    this.repo = deps.documentTypeRepository;
  }

  async create(input: CreateDocumentTypeInput): Promise<DocumentType> {
    const byName = await this.repo.getByName(input.name);
    if (byName) throw new DomainError('document_type_name_conflict', 'Document type name exists');
    return this.repo.create(input);
  }

  async update(id: UUID, patch: UpdateDocumentTypeInput): Promise<DocumentType> {
    const found = await this.repo.getById(id);
    if (!found) throw new DomainError('document_type_not_found', 'Document type not found');
    if (patch.name && patch.name !== found.name) {
      const conflict = await this.repo.getByName(patch.name);
      if (conflict)
        throw new DomainError('document_type_name_conflict', 'Document type name exists');
    }
    return this.repo.update(id, patch);
  }

  getById(id: UUID): Promise<DocumentType | null> {
    return this.repo.getById(id);
  }

  list(params?: ListDocumentTypesParams): Promise<DocumentType[]> {
    return this.repo.list(params);
  }

  async remove(id: UUID): Promise<void> {
    const found = await this.repo.getById(id);
    if (!found) throw new DomainError('document_type_not_found', 'Document type not found');
    await this.repo.delete(id);
  }
}

