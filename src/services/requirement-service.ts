import type { DocumentType, Employee, EmployeeDocumentRequirement, UUID } from '../domain/types.js';
import { DomainError } from '../domain/errors.js';
import type { DocumentTypeRepository } from '../repositories/document-type-repository.js';
import type { EmployeeRepository } from '../repositories/employee-repository.js';
import type { RequirementRepository } from '../repositories/requirement-repository.js';
import type { Repositories, UnitOfWork } from '../repositories/unit-of-work.js';

export interface UpdateRequirementsBatchInput {
  readonly employeeId: UUID;
  readonly add?: readonly UUID[];
  readonly remove?: readonly UUID[];
}

export interface EmployeeStatusItemSubmitted {
  readonly documentTypeId: UUID;
  readonly name: string;
  readonly submittedAt: Date;
}

export interface EmployeeStatusItemPending {
  readonly documentTypeId: UUID;
  readonly name: string;
}

export interface EmployeeStatus {
  readonly employee: Employee;
  readonly submitted: EmployeeStatusItemSubmitted[];
  readonly pending: EmployeeStatusItemPending[];
}

export class RequirementService {
  private readonly repo: RequirementRepository;
  private readonly empRepo: EmployeeRepository;
  private readonly typeRepo: DocumentTypeRepository;
  private readonly uow: UnitOfWork;

  constructor(deps: {
    requirementRepository: RequirementRepository;
    employeeRepository: EmployeeRepository;
    documentTypeRepository: DocumentTypeRepository;
    unitOfWork: UnitOfWork;
  }) {
    this.repo = deps.requirementRepository;
    this.empRepo = deps.employeeRepository;
    this.typeRepo = deps.documentTypeRepository;
    this.uow = deps.unitOfWork;
  }

  async updateRequirementsInBatch(input: UpdateRequirementsBatchInput): Promise<EmployeeStatus> {
    const employee = await this.empRepo.getById(input.employeeId);
    if (!employee) throw new DomainError('employee_not_found', 'Employee not found');

    const toAdd = new Set(input.add ?? []);
    const toRemove = new Set(input.remove ?? []);

    await this.uow.inTransaction(async (repos: Repositories) => {
      for (const typeId of toAdd) {
        const exists = await this.typeRepo.getById(typeId);
        if (!exists) throw new DomainError('document_type_not_found', 'Document type not found');
        await repos.requirement.add(input.employeeId, typeId);
      }
      for (const typeId of toRemove) {
        await repos.requirement.remove(input.employeeId, typeId);
      }
    });

    return this.getEmployeeStatus(input.employeeId);
  }

  async getEmployeeStatus(employeeId: UUID): Promise<EmployeeStatus> {
    const employee = await this.empRepo.getById(employeeId);
    if (!employee) throw new DomainError('employee_not_found', 'Employee not found');
    const requirements = await this.repo.findByEmployee(employeeId);
    const typeIds = [...new Set(requirements.map((r) => r.documentTypeId))];
    const types = await Promise.all(typeIds.map((id) => this.typeRepo.getById(id)));
    const typeById = new Map<UUID, DocumentType>();
    types.filter(Boolean).forEach((t) => typeById.set((t as DocumentType).documentTypeId, t as DocumentType));

    const submitted = requirements
      .filter((r) => r.status === 'submitted' && r.submittedAt)
      .map((r) => ({
        documentTypeId: r.documentTypeId,
        name: (typeById.get(r.documentTypeId) as DocumentType).name,
        submittedAt: r.submittedAt as Date
      }));
    const pending = requirements
      .filter((r) => r.status === 'pending')
      .map((r) => ({ documentTypeId: r.documentTypeId, name: (typeById.get(r.documentTypeId) as DocumentType).name }));

    return { employee, submitted, pending };
  }

  async listGlobalPending(params: {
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
    readonly page: number;
    readonly pageSize: number;
    readonly total: number;
  }> {
    const { items, total } = await this.repo.listPending(params);
    const pageSize = params.limit;
    const page = Math.floor(params.offset / pageSize) + 1;
    return { items, page, pageSize, total };
  }
}
