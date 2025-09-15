export type UUID = string;

export interface Employee {
  readonly employeeId: UUID;
  readonly name: string;
  readonly documentCpf: string;
  readonly hiredAt: Date;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface DocumentType {
  readonly documentTypeId: UUID;
  readonly name: string;
  readonly active: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export type RequirementStatus = 'pending' | 'submitted';

export interface EmployeeDocumentRequirement {
  readonly employeeDocumentRequirementId: UUID;
  readonly employeeId: UUID;
  readonly documentTypeId: UUID;
  readonly status: RequirementStatus;
  readonly submittedAt?: Date;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface Document {
  readonly documentId: UUID;
  readonly employeeId: UUID;
  readonly documentTypeId: UUID;
  readonly metadata?: Record<string, unknown>;
  readonly submittedAt: Date;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

