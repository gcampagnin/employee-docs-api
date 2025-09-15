import type { Queryable } from '../../infra/db.js';
import type { Document, UUID } from '../../domain/types.js';
import type { CreateDocumentInput, DocumentRepository } from '../document-repository.js';
import { mapDocument, type DocumentRow } from './mappers.js';

export class PgDocumentRepository implements DocumentRepository {
  private readonly db: Queryable;

  constructor(db: Queryable) {
    this.db = db;
  }

  async create(input: CreateDocumentInput): Promise<Document> {
    const row = await this.db.one<DocumentRow>(
      `INSERT INTO documents(employee_id, document_type_id, metadata, submitted_at)
       VALUES($1, $2, $3, COALESCE($4, NOW()))
       RETURNING document_id, employee_id, document_type_id, metadata, submitted_at, created_at, updated_at`,
      [input.employeeId, input.documentTypeId, input.metadata ?? null, input.submittedAt ?? null]
    );
    return mapDocument(row);
  }

  async listByEmployee(employeeId: UUID): Promise<Document[]> {
    const rows = await this.db.manyOrNone<DocumentRow>(
      `SELECT document_id, employee_id, document_type_id, metadata, submitted_at, created_at, updated_at
       FROM documents WHERE employee_id = $1
       ORDER BY submitted_at DESC, created_at DESC`,
      [employeeId]
    );
    return rows.map(mapDocument);
  }
}
