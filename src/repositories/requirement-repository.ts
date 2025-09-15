import type {
  EmployeeDocumentRequirement,
  RequirementStatus,
  UUID
} from '../domain/types.js';

export interface RequirementRepository {
  add(employeeId: UUID, documentTypeId: UUID): Promise<EmployeeDocumentRequirement>;
  remove(employeeId: UUID, documentTypeId: UUID): Promise<void>;
  find(employeeId: UUID, documentTypeId: UUID): Promise<EmployeeDocumentRequirement | null>;
  findByEmployee(employeeId: UUID): Promise<EmployeeDocumentRequirement[]>;
  markSubmitted(
    employeeId: UUID,
    documentTypeId: UUID,
    submittedAt: Date
  ): Promise<EmployeeDocumentRequirement>;
  updateStatus(
    employeeId: UUID,
    documentTypeId: UUID,
    status: RequirementStatus
  ): Promise<EmployeeDocumentRequirement>;

  listPending(params: {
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
  }>;
}
