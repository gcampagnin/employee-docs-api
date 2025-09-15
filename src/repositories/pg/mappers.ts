import type { Document, DocumentType, Employee, EmployeeDocumentRequirement, RequirementStatus } from '../../domain/types.js';

export interface EmployeeRow {
  employee_id: string;
  name: string;
  document_cpf: string;
  hired_at: string;
  created_at: string;
  updated_at: string;
}

export interface DocumentTypeRow {
  document_type_id: string;
  name: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface RequirementRow {
  employee_document_requirement_id: string;
  employee_id: string;
  document_type_id: string;
  status: RequirementStatus;
  submitted_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface DocumentRow {
  document_id: string;
  employee_id: string;
  document_type_id: string;
  metadata: Record<string, unknown> | null;
  submitted_at: string;
  created_at: string;
  updated_at: string;
}

export function mapEmployee(row: EmployeeRow): Employee {
  return {
    employeeId: String(row.employee_id),
    name: String(row.name),
    documentCpf: String(row.document_cpf),
    hiredAt: new Date(String(row.hired_at)),
    createdAt: new Date(String(row.created_at)),
    updatedAt: new Date(String(row.updated_at))
  };
}

export function mapDocumentType(row: DocumentTypeRow): DocumentType {
  return {
    documentTypeId: String(row.document_type_id),
    name: String(row.name),
    active: Boolean(row.active),
    createdAt: new Date(String(row.created_at)),
    updatedAt: new Date(String(row.updated_at))
  };
}

export function mapRequirement(row: RequirementRow): EmployeeDocumentRequirement {
  return {
    employeeDocumentRequirementId: String(row.employee_document_requirement_id),
    employeeId: String(row.employee_id),
    documentTypeId: String(row.document_type_id),
    status: row.status,
    ...(row.submitted_at ? { submittedAt: new Date(String(row.submitted_at)) } : {}),
    createdAt: new Date(String(row.created_at)),
    updatedAt: new Date(String(row.updated_at))
  };
}

export function mapDocument(row: DocumentRow): Document {
  return {
    documentId: String(row.document_id),
    employeeId: String(row.employee_id),
    documentTypeId: String(row.document_type_id),
    ...(row.metadata != null ? { metadata: row.metadata } : {}),
    submittedAt: new Date(String(row.submitted_at)),
    createdAt: new Date(String(row.created_at)),
    updatedAt: new Date(String(row.updated_at))
  };
}
