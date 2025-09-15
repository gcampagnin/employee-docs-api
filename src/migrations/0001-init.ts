import type { IDatabase } from 'pg-promise';

type Tx = IDatabase<unknown>;

const migration = {
  id: '0001',
  name: 'init',
  up: async (tx: Tx): Promise<void> => {
    // Extensions
    await tx.none('CREATE EXTENSION IF NOT EXISTS pgcrypto');

    // employees
    await tx.none(
      `CREATE TABLE IF NOT EXISTS employees (
        employee_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name TEXT NOT NULL,
        document_cpf TEXT NOT NULL UNIQUE,
        hired_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`
    );
    await tx.none('CREATE INDEX IF NOT EXISTS idx_employees_name ON employees (name ASC)');

    // document_types
    await tx.none(
      `CREATE TABLE IF NOT EXISTS document_types (
        document_type_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name TEXT NOT NULL UNIQUE,
        active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`
    );
    await tx.none(
      'CREATE INDEX IF NOT EXISTS idx_document_types_active ON document_types (active ASC)'
    );

    // employee_document_requirements
    await tx.none(
      `CREATE TABLE IF NOT EXISTS employee_document_requirements (
        employee_document_requirement_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        employee_id UUID NOT NULL REFERENCES employees(employee_id) ON DELETE CASCADE,
        document_type_id UUID NOT NULL REFERENCES document_types(document_type_id),
        status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','submitted')),
        submitted_at TIMESTAMPTZ NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT uq_employee_document UNIQUE (employee_id, document_type_id)
      )`
    );
    await tx.none(
      'CREATE INDEX IF NOT EXISTS idx_edr_employee_id ON employee_document_requirements (employee_id ASC)'
    );
    await tx.none(
      'CREATE INDEX IF NOT EXISTS idx_edr_document_type_id ON employee_document_requirements (document_type_id ASC)'
    );
    await tx.none(
      'CREATE INDEX IF NOT EXISTS idx_edr_status ON employee_document_requirements (status ASC)'
    );

    // documents (history of submissions)
    await tx.none(
      `CREATE TABLE IF NOT EXISTS documents (
        document_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        employee_id UUID NOT NULL REFERENCES employees(employee_id) ON DELETE CASCADE,
        document_type_id UUID NOT NULL REFERENCES document_types(document_type_id),
        metadata JSONB,
        submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`
    );
    await tx.none('CREATE INDEX IF NOT EXISTS idx_documents_employee ON documents (employee_id ASC)');
    await tx.none(
      'CREATE INDEX IF NOT EXISTS idx_documents_type ON documents (document_type_id ASC)'
    );
  },
  down: async (tx: Tx): Promise<void> => {
    await tx.none('DROP TABLE IF EXISTS documents');
    await tx.none('DROP TABLE IF EXISTS employee_document_requirements');
    await tx.none('DROP TABLE IF EXISTS document_types');
    await tx.none('DROP TABLE IF EXISTS employees');
    // keep extension installed (harmless if kept)
  }
};

export default migration;

