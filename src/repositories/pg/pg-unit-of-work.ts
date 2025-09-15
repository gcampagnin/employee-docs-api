import type { IDatabase } from 'pg-promise';
import type { Repositories, UnitOfWork } from '../unit-of-work.js';
import { PgEmployeeRepository } from './pg-employee-repository.js';
import { PgDocumentTypeRepository } from './pg-document-type-repository.js';
import { PgRequirementRepository } from './pg-requirement-repository.js';
import { PgDocumentRepository } from './pg-document-repository.js';

export function createPgRepositories(conn: IDatabase<unknown>): Repositories {
  return {
    employee: new PgEmployeeRepository(conn),
    documentType: new PgDocumentTypeRepository(conn),
    requirement: new PgRequirementRepository(conn),
    document: new PgDocumentRepository(conn)
  };
}

export class PgUnitOfWork implements UnitOfWork {
  private readonly db: IDatabase<unknown>;
  private readonly baseRepos: Repositories;

  constructor(db: IDatabase<unknown>) {
    this.db = db;
    this.baseRepos = createPgRepositories(db);
  }

  inTransaction<T>(fn: (repos: Repositories) => Promise<T>): Promise<T> {
    return this.db.tx((tx) => fn(createPgRepositories(tx)));
  }

  get repositories(): Repositories {
    return this.baseRepos;
  }
}

