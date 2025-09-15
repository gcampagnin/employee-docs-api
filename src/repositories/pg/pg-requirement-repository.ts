import type { IDatabase } from 'pg-promise';
import type { EmployeeDocumentRequirement, RequirementStatus, UUID } from '../../domain/types.js';
import type { RequirementRepository } from '../requirement-repository.js';
import { mapRequirement } from './mappers.js';

export class PgRequirementRepository implements RequirementRepository {
  private readonly db: IDatabase<unknown>;

  constructor(db: IDatabase<unknown>) {
    this.db = db;
  }

  async add(employeeId: UUID, documentTypeId: UUID): Promise<EmployeeDocumentRequirement> {
    const row = await this.db.one(
      `INSERT INTO employee_document_requirements(employee_id, document_type_id)
       VALUES($1, $2)
       ON CONFLICT (employee_id, document_type_id) DO UPDATE SET updated_at = NOW()
       RETURNING employee_document_requirement_id, employee_id, document_type_id, status, submitted_at, created_at, updated_at`,
      [employeeId, documentTypeId]
    );
    return mapRequirement(row);
  }

  async remove(employeeId: UUID, documentTypeId: UUID): Promise<void> {
    await this.db.none(
      'DELETE FROM employee_document_requirements WHERE employee_id = $1 AND document_type_id = $2',
      [employeeId, documentTypeId]
    );
  }

  async find(employeeId: UUID, documentTypeId: UUID): Promise<EmployeeDocumentRequirement | null> {
    const row = await this.db.oneOrNone(
      `SELECT employee_document_requirement_id, employee_id, document_type_id, status, submitted_at, created_at, updated_at
       FROM employee_document_requirements
       WHERE employee_id = $1 AND document_type_id = $2`,
      [employeeId, documentTypeId]
    );
    return row ? mapRequirement(row) : null;
  }

  async findByEmployee(employeeId: UUID): Promise<EmployeeDocumentRequirement[]> {
    const rows = await this.db.manyOrNone(
      `SELECT employee_document_requirement_id, employee_id, document_type_id, status, submitted_at, created_at, updated_at
       FROM employee_document_requirements
       WHERE employee_id = $1
       ORDER BY created_at ASC`,
      [employeeId]
    );
    return rows.map(mapRequirement);
  }

  async markSubmitted(
    employeeId: UUID,
    documentTypeId: UUID,
    submittedAt: Date
  ): Promise<EmployeeDocumentRequirement> {
    const row = await this.db.one(
      `UPDATE employee_document_requirements SET
         status = 'submitted',
         submitted_at = $3,
         updated_at = NOW()
       WHERE employee_id = $1 AND document_type_id = $2
       RETURNING employee_document_requirement_id, employee_id, document_type_id, status, submitted_at, created_at, updated_at`,
      [employeeId, documentTypeId, submittedAt]
    );
    return mapRequirement(row);
  }

  async updateStatus(
    employeeId: UUID,
    documentTypeId: UUID,
    status: RequirementStatus
  ): Promise<EmployeeDocumentRequirement> {
    const row = await this.db.one(
      `UPDATE employee_document_requirements SET
         status = $3,
         updated_at = NOW()
       WHERE employee_id = $1 AND document_type_id = $2
       RETURNING employee_document_requirement_id, employee_id, document_type_id, status, submitted_at, created_at, updated_at`,
      [employeeId, documentTypeId, status]
    );
    return mapRequirement(row);
  }
}

