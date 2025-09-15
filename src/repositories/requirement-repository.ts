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
}

