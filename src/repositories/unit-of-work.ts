import type { EmployeeRepository } from './employee-repository.js';
import type { DocumentTypeRepository } from './document-type-repository.js';
import type { RequirementRepository } from './requirement-repository.js';
import type { DocumentRepository } from './document-repository.js';

export interface Repositories {
  readonly employee: EmployeeRepository;
  readonly documentType: DocumentTypeRepository;
  readonly requirement: RequirementRepository;
  readonly document: DocumentRepository;
}

export interface UnitOfWork {
  inTransaction<T>(fn: (repos: Repositories) => Promise<T>): Promise<T>;
}

