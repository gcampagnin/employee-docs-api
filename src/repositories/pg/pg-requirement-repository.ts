import type { Queryable } from '../../infra/db.js';
import type { EmployeeDocumentRequirement, RequirementStatus, UUID } from '../../domain/types.js';
import type { RequirementRepository } from '../requirement-repository.js';
import { mapRequirement, type RequirementRow } from './mappers.js';

export class PgRequirementRepository implements RequirementRepository {
  private readonly db: Queryable;

  constructor(db: Queryable) {
    this.db = db;
  }

  async add(employeeId: UUID, documentTypeId: UUID): Promise<EmployeeDocumentRequirement> {
    const row = await this.db.one<RequirementRow>(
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
    const row = await this.db.oneOrNone<RequirementRow>(
      `SELECT employee_document_requirement_id, employee_id, document_type_id, status, submitted_at, created_at, updated_at
       FROM employee_document_requirements
       WHERE employee_id = $1 AND document_type_id = $2`,
      [employeeId, documentTypeId]
    );
    return row ? mapRequirement(row) : null;
  }

  async findByEmployee(employeeId: UUID): Promise<EmployeeDocumentRequirement[]> {
    const rows = await this.db.manyOrNone<RequirementRow>(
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
    const row = await this.db.one<RequirementRow>(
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
    const row = await this.db.one<RequirementRow>(
      `UPDATE employee_document_requirements SET
         status = $3,
         updated_at = NOW()
       WHERE employee_id = $1 AND document_type_id = $2
       RETURNING employee_document_requirement_id, employee_id, document_type_id, status, submitted_at, created_at, updated_at`,
      [employeeId, documentTypeId, status]
    );
    return mapRequirement(row);
  }

  async listPending(params: {
    readonly employeeId?: UUID;
    readonly documentTypeId?: UUID;
    readonly limit: number;
    readonly offset: number;
  }): Promise<{
    readonly items: Array<{
      readonly employeeId: UUID;
      readonly employeeName: string;
      readonly documentTypeId: UUID;
      readonly documentTypeName: string;
      readonly hiredAt: Date;
    }>;
    readonly total: number;
  }> {
    const filters: string[] = ["r.status = 'pending'"];
    const values: unknown[] = [];
    if (params.employeeId) {
      values.push(params.employeeId);
      filters.push(`r.employee_id = $${values.length}`);
    }
    if (params.documentTypeId) {
      values.push(params.documentTypeId);
      filters.push(`r.document_type_id = $${values.length}`);
    }
    const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

    type PendingRow = {
      employee_id: string;
      employee_name: string;
      hired_at: string;
      document_type_id: string;
      document_type_name: string;
    };
    const items = await this.db.manyOrNone<PendingRow>(
      `SELECT e.employee_id, e.name AS employee_name, e.hired_at,
              dt.document_type_id, dt.name AS document_type_name
       FROM employee_document_requirements r
       JOIN employees e USING (employee_id)
       JOIN document_types dt USING (document_type_id)
       ${where}
       ORDER BY e.name ASC, dt.name ASC
       LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      [...values, params.limit, params.offset]
    );

    const countRow = await this.db.one<{ total: number }>(
      `SELECT COUNT(*)::int AS total
       FROM employee_document_requirements r
       JOIN employees e USING (employee_id)
       JOIN document_types dt USING (document_type_id)
       ${where}`,
      values
    );

    return {
      items: items.map((row) => ({
        employeeId: row.employee_id,
        employeeName: row.employee_name,
        documentTypeId: row.document_type_id,
        documentTypeName: row.document_type_name,
        hiredAt: new Date(row.hired_at)
      })),
      total: countRow.total
    };
  }
}
