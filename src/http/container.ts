import { db } from '../infra/db.js';
import { PgUnitOfWork, createPgRepositories } from '../repositories/pg/pg-unit-of-work.js';
import { EmployeeService } from '../services/employee-service.js';
import { DocumentTypeService } from '../services/document-type-service.js';
import { RequirementService } from '../services/requirement-service.js';
import { DocumentService } from '../services/document-service.js';
import type { Repositories } from '../repositories/unit-of-work.js';

type Container = {
  uow: PgUnitOfWork;
  repos: Repositories;
  services: {
    employeeService: EmployeeService;
    documentTypeService: DocumentTypeService;
    requirementService: RequirementService;
    documentService: DocumentService;
  };
};

export function buildContainer(): Container {
  const uow = new PgUnitOfWork(db);
  const repos = createPgRepositories(db);
  const employeeService = new EmployeeService({ employeeRepository: repos.employee });
  const documentTypeService = new DocumentTypeService({
    documentTypeRepository: repos.documentType
  });
  const requirementService = new RequirementService({
    requirementRepository: repos.requirement,
    employeeRepository: repos.employee,
    documentTypeRepository: repos.documentType,
    unitOfWork: uow
  });
  const documentService = new DocumentService({
    documentRepository: repos.document,
    requirementRepository: repos.requirement,
    unitOfWork: uow
  });
  return {
    uow,
    repos,
    services: { employeeService, documentTypeService, requirementService, documentService }
  };
}
