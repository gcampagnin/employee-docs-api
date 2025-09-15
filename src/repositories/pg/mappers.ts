import type {
  Document,
  DocumentType,
  Employee,
  EmployeeDocumentRequirement
} from '../../domain/types.js';

export type Row = Record<string, unknown>;

export function mapEmployee(row: Row): Employee {
  return {
    employeeId: String(row.employee_id),
    name: String(row.name),
    documentCpf: String(row.document_cpf),
    hiredAt: new Date(String(row.hired_at)),
    createdAt: new Date(String(row.created_at)),
    updatedAt: new Date(String(row.updated_at))
  };
}

export function mapDocumentType(row: Row): DocumentType {
  return {
    documentTypeId: String(row.document_type_id),
    name: String(row.name),
    active: Boolean(row.active),
    createdAt: new Date(String(row.created_at)),
    updatedAt: new Date(String(row.updated_at))
  };
}

export function mapRequirement(row: Row): EmployeeDocumentRequirement {
  return {
    employeeDocumentRequirementId: String(row.employee_document_requirement_id),
    employeeId: String(row.employee_id),
    documentTypeId: String(row.document_type_id),
    status: row.status as 'pending' | 'submitted',
    ...(row.submitted_at ? { submittedAt: new Date(String(row.submitted_at)) } : {}),
    createdAt: new Date(String(row.created_at)),
    updatedAt: new Date(String(row.updated_at))
  } as EmployeeDocumentRequirement;
}

export function mapDocument(row: Row): Document {
  return {
    documentId: String(row.document_id),
    employeeId: String(row.employee_id),
    documentTypeId: String(row.document_type_id),
    ...(row.metadata != null ? { metadata: row.metadata as Record<string, unknown> } : {}),
    submittedAt: new Date(String(row.submitted_at)),
    createdAt: new Date(String(row.created_at)),
    updatedAt: new Date(String(row.updated_at))
  } as Document;
}
