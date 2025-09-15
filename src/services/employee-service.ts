import type { Employee, UUID } from '../domain/types.js';
import { DomainError } from '../domain/errors.js';
import type {
  CreateEmployeeInput,
  EmployeeRepository,
  ListEmployeesParams,
  UpdateEmployeeInput
} from '../repositories/employee-repository.js';

export class EmployeeService {
  private readonly repo: EmployeeRepository;

  constructor(deps: { employeeRepository: EmployeeRepository }) {
    this.repo = deps.employeeRepository;
  }

  async createEmployee(input: CreateEmployeeInput): Promise<Employee> {
    const existing = await this.repo.getByCpf(input.documentCpf);
    if (existing) {
      throw new DomainError('employee_cpf_conflict', 'Employee with CPF already exists');
    }
    return this.repo.create(input);
  }

  async updateEmployee(id: UUID, patch: UpdateEmployeeInput): Promise<Employee> {
    const found = await this.repo.getById(id);
    if (!found) throw new DomainError('employee_not_found', 'Employee not found');
    if (patch.documentCpf && patch.documentCpf !== found.documentCpf) {
      const conflict = await this.repo.getByCpf(patch.documentCpf);
      if (conflict) throw new DomainError('employee_cpf_conflict', 'Employee CPF already exists');
    }
    return this.repo.update(id, patch);
  }

  getEmployee(id: UUID): Promise<Employee | null> {
    return this.repo.getById(id);
  }

  listEmployees(params: ListEmployeesParams): Promise<Employee[]> {
    return this.repo.list(params);
  }

  async deleteEmployee(id: UUID): Promise<void> {
    const found = await this.repo.getById(id);
    if (!found) throw new DomainError('employee_not_found', 'Employee not found');
    await this.repo.delete(id);
  }
}

