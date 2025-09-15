import type { Queryable } from '../../infra/db.js';
import type { DocumentType, UUID } from '../../domain/types.js';
import type {
  CreateDocumentTypeInput,
  DocumentTypeRepository,
  ListDocumentTypesParams,
  UpdateDocumentTypeInput
} from '../document-type-repository.js';
import { mapDocumentType, type DocumentTypeRow } from './mappers.js';

export class PgDocumentTypeRepository implements DocumentTypeRepository {
  private readonly db: Queryable;

  constructor(db: Queryable) {
    this.db = db;
  }

  async create(input: CreateDocumentTypeInput): Promise<DocumentType> {
    const row = await this.db.one<DocumentTypeRow>(
      `INSERT INTO document_types(name)
       VALUES($1)
       RETURNING document_type_id, name, active, created_at, updated_at`,
      [input.name]
    );
    return mapDocumentType(row);
  }

  async update(id: UUID, patch: UpdateDocumentTypeInput): Promise<DocumentType> {
    const row = await this.db.one<DocumentTypeRow>(
      `UPDATE document_types SET
         name = COALESCE($2, name),
         active = COALESCE($3, active),
         updated_at = NOW()
       WHERE document_type_id = $1
       RETURNING document_type_id, name, active, created_at, updated_at`,
      [id, patch.name ?? null, patch.active ?? null]
    );
    return mapDocumentType(row);
  }

  async getById(id: UUID): Promise<DocumentType | null> {
    const row = await this.db.oneOrNone<DocumentTypeRow>(
      `SELECT document_type_id, name, active, created_at, updated_at
       FROM document_types WHERE document_type_id = $1`,
      [id]
    );
    return row ? mapDocumentType(row) : null;
  }

  async getByName(name: string): Promise<DocumentType | null> {
    const row = await this.db.oneOrNone<DocumentTypeRow>(
      `SELECT document_type_id, name, active, created_at, updated_at
       FROM document_types WHERE name = $1`,
      [name]
    );
    return row ? mapDocumentType(row) : null;
  }

  async list(params?: ListDocumentTypesParams): Promise<DocumentType[]> {
    if (params && typeof params.active === 'boolean') {
      const rows = await this.db.manyOrNone<DocumentTypeRow>(
        `SELECT document_type_id, name, active, created_at, updated_at
         FROM document_types WHERE active = $1
         ORDER BY name ASC`,
        [params.active]
      );
      return rows.map(mapDocumentType);
    }
    const rows = await this.db.manyOrNone<DocumentTypeRow>(
      `SELECT document_type_id, name, active, created_at, updated_at
       FROM document_types
       ORDER BY name ASC`
    );
    return rows.map(mapDocumentType);
  }

  async delete(id: UUID): Promise<void> {
    await this.db.none('DELETE FROM document_types WHERE document_type_id = $1', [id]);
  }
}
