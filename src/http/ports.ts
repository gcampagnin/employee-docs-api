import type { Employee, UUID, DocumentType } from '../domain/types.js';
import type {
  CreateEmployeeInput,
  ListEmployeesParams,
  UpdateEmployeeInput
} from '../repositories/employee-repository.js';
import type {
  CreateDocumentTypeInput,
  ListDocumentTypesParams,
  UpdateDocumentTypeInput
} from '../repositories/document-type-repository.js';
import type { UpdateRequirementsBatchInput, EmployeeStatus } from '../services/requirement-service.js';
import type { SubmitDocumentInput } from '../services/document-service.js';
import type { Document, EmployeeDocumentRequirement } from '../domain/types.js';

export interface EmployeeServicePort {
  createEmployee(input: CreateEmployeeInput): Promise<Employee>;
  updateEmployee(id: UUID, patch: UpdateEmployeeInput): Promise<Employee>;
  getEmployee(id: UUID): Promise<Employee | null>;
  listEmployees(params: ListEmployeesParams): Promise<Employee[]>;
  deleteEmployee(id: UUID): Promise<void>;
}

export interface DocumentTypeServicePort {
  create(input: CreateDocumentTypeInput): Promise<DocumentType>;
  update(id: UUID, patch: UpdateDocumentTypeInput): Promise<DocumentType>;
  getById(id: UUID): Promise<DocumentType | null>;
  list(params?: ListDocumentTypesParams): Promise<DocumentType[]>;
  remove(id: UUID): Promise<void>;
}

export interface RequirementServicePort {
  updateRequirementsInBatch(input: UpdateRequirementsBatchInput): Promise<EmployeeStatus>;
  getEmployeeStatus(employeeId: UUID): Promise<EmployeeStatus>;
  listGlobalPending(params: {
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
  }>;
}

export interface DocumentServicePort {
  submitDocument(input: SubmitDocumentInput): Promise<{
    requirement: EmployeeDocumentRequirement;
    document: Document;
  }>;
}

