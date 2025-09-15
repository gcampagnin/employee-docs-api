import type { Queryable } from '../../infra/db.js';
import type { Employee, UUID } from '../../domain/types.js';
import type {
  CreateEmployeeInput,
  EmployeeRepository,
  ListEmployeesParams,
  UpdateEmployeeInput
} from '../employee-repository.js';
import { mapEmployee, type EmployeeRow } from './mappers.js';

export class PgEmployeeRepository implements EmployeeRepository {
  private readonly db: Queryable;

  constructor(db: Queryable) {
    this.db = db;
  }

  async create(input: CreateEmployeeInput): Promise<Employee> {
    const row = await this.db.one<EmployeeRow>(
      `INSERT INTO employees(name, document_cpf, hired_at)
       VALUES($1, $2, $3)
       RETURNING employee_id, name, document_cpf, hired_at, created_at, updated_at`,
      [input.name, input.documentCpf, input.hiredAt]
    );
    return mapEmployee(row);
  }

  async update(employeeId: UUID, patch: UpdateEmployeeInput): Promise<Employee> {
    const row = await this.db.one<EmployeeRow>(
      `UPDATE employees SET
         name = COALESCE($2, name),
         document_cpf = COALESCE($3, document_cpf),
         hired_at = COALESCE($4, hired_at),
         updated_at = NOW()
       WHERE employee_id = $1
       RETURNING employee_id, name, document_cpf, hired_at, created_at, updated_at`,
      [employeeId, patch.name ?? null, patch.documentCpf ?? null, patch.hiredAt ?? null]
    );
    return mapEmployee(row);
  }

  async getById(employeeId: UUID): Promise<Employee | null> {
    const row = await this.db.oneOrNone<EmployeeRow>(
      `SELECT employee_id, name, document_cpf, hired_at, created_at, updated_at
       FROM employees WHERE employee_id = $1`,
      [employeeId]
    );
    return row ? mapEmployee(row) : null;
  }

  async getByCpf(documentCpf: string): Promise<Employee | null> {
    const row = await this.db.oneOrNone<EmployeeRow>(
      `SELECT employee_id, name, document_cpf, hired_at, created_at, updated_at
       FROM employees WHERE document_cpf = $1`,
      [documentCpf]
    );
    return row ? mapEmployee(row) : null;
  }

  async list(params: ListEmployeesParams): Promise<Employee[]> {
    const rows = await this.db.manyOrNone<EmployeeRow>(
      `SELECT employee_id, name, document_cpf, hired_at, created_at, updated_at
       FROM employees
       ORDER BY name ASC
       LIMIT $1 OFFSET $2`,
      [params.limit, params.offset]
    );
    return rows.map(mapEmployee);
  }

  async delete(employeeId: UUID): Promise<void> {
    await this.db.none('DELETE FROM employees WHERE employee_id = $1', [employeeId]);
  }
}
