export type DomainErrorCode =
  | 'employee_not_found'
  | 'employee_cpf_conflict'
  | 'document_type_not_found'
  | 'document_type_name_conflict'
  | 'requirement_not_found'
  | 'requirement_not_linked'
  | 'bad_request';

export class DomainError extends Error {
  public readonly code: DomainErrorCode;
  constructor(code: DomainErrorCode, message: string) {
    super(message);
    this.name = 'DomainError';
    this.code = code;
  }
}

