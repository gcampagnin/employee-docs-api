import type { Employee, UUID } from '../domain/types.js';

export interface CreateEmployeeInput {
  readonly name: string;
  readonly documentCpf: string;
  readonly hiredAt: Date;
}

export interface UpdateEmployeeInput {
  readonly name?: string;
  readonly documentCpf?: string;
  readonly hiredAt?: Date;
}

export interface ListEmployeesParams {
  readonly offset: number;
  readonly limit: number;
}

export interface EmployeeRepository {
  create(input: CreateEmployeeInput): Promise<Employee>;
  update(employeeId: UUID, patch: UpdateEmployeeInput): Promise<Employee>;
  getById(employeeId: UUID): Promise<Employee | null>;
  getByCpf(documentCpf: string): Promise<Employee | null>;
  list(params: ListEmployeesParams): Promise<Employee[]>;
  delete(employeeId: UUID): Promise<void>;
}

