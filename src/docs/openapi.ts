import type { Application, Request, Response } from 'express';

type Schema = Record<string, unknown>;

const openApiSpec: Schema = {
  openapi: '3.0.3',
  info: {
    title: 'Employee Documentation API',
    version: '0.1.0',
    description:
      'API to manage employees, document types, requirements, submissions, and global pending list.'
  },
  tags: [
    { name: 'health' },
    { name: 'employees' },
    { name: 'document-types' },
    { name: 'requirements' },
    { name: 'documents' },
    { name: 'pending' }
  ],
  paths: {
    '/health': {
      get: {
        tags: ['health'],
        summary: 'Health check',
        responses: {
          '200': {
            description: 'OK',
            content: { 'application/json': { schema: { type: 'object', properties: { status: { type: 'string', example: 'ok' } } } } }
          }
        }
      }
    },
    '/employees': {
      post: {
        tags: ['employees'],
        summary: 'Create employee',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateEmployeeInput' }
            }
          }
        },
        responses: {
          '201': { description: 'Created', content: { 'application/json': { schema: { $ref: '#/components/schemas/Employee' } } } },
          '400': { $ref: '#/components/responses/BadRequest' },
          '409': { $ref: '#/components/responses/Conflict' },
          '422': { $ref: '#/components/responses/UnprocessableEntity' }
        }
      },
      get: {
        tags: ['employees'],
        summary: 'List employees',
        parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100 } },
          { name: 'offset', in: 'query', schema: { type: 'integer', minimum: 0 } },
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1 } },
          { name: 'pageSize', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100 } }
        ],
        responses: {
          '200': { description: 'OK', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Employee' } } } } }
        }
      }
    },
    '/employees/{employeeId}': {
      get: {
        tags: ['employees'],
        summary: 'Get employee by id',
        parameters: [{ $ref: '#/components/parameters/EmployeeId' }],
        responses: {
          '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/Employee' } } } },
          '404': { $ref: '#/components/responses/NotFound' }
        }
      },
      put: {
        tags: ['employees'],
        summary: 'Update employee',
        parameters: [{ $ref: '#/components/parameters/EmployeeId' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateEmployeeInput' } } }
        },
        responses: {
          '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/Employee' } } } },
          '400': { $ref: '#/components/responses/BadRequest' },
          '422': { $ref: '#/components/responses/UnprocessableEntity' },
          '404': { $ref: '#/components/responses/NotFound' },
          '409': { $ref: '#/components/responses/Conflict' }
        }
      },
      delete: {
        tags: ['employees'],
        summary: 'Delete employee',
        parameters: [{ $ref: '#/components/parameters/EmployeeId' }],
        responses: { '200': { description: 'OK', content: { 'application/json': { schema: { type: 'object' } } } }, '404': { $ref: '#/components/responses/NotFound' } }
      }
    },
    '/document-types': {
      post: {
        tags: ['document-types'],
        summary: 'Create document type',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateDocumentTypeInput' } } } },
        responses: {
          '201': { description: 'Created', content: { 'application/json': { schema: { $ref: '#/components/schemas/DocumentType' } } } },
          '409': { $ref: '#/components/responses/Conflict' }
        }
      },
      get: {
        tags: ['document-types'],
        summary: 'List document types',
        parameters: [{ name: 'active', in: 'query', schema: { type: 'boolean' } }],
        responses: { '200': { description: 'OK', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/DocumentType' } } } } } }
      }
    },
    '/document-types/{typeId}': {
      put: {
        tags: ['document-types'],
        summary: 'Update document type',
        parameters: [{ $ref: '#/components/parameters/DocumentTypeId' }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateDocumentTypeInput' } } } },
        responses: {
          '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/DocumentType' } } } },
          '404': { $ref: '#/components/responses/NotFound' },
          '409': { $ref: '#/components/responses/Conflict' }
        }
      },
      delete: {
        tags: ['document-types'],
        summary: 'Delete document type',
        parameters: [{ $ref: '#/components/parameters/DocumentTypeId' }],
        responses: { '200': { description: 'OK', content: { 'application/json': { schema: { type: 'object' } } } }, '404': { $ref: '#/components/responses/NotFound' } }
      }
    },
    '/employees/{employeeId}/requirements': {
      post: {
        tags: ['requirements'],
        summary: 'Batch add/remove requirements for employee',
        parameters: [{ $ref: '#/components/parameters/EmployeeId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateRequirementsBatchInput' }
            }
          }
        },
        responses: {
          '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/EmployeeStatus' } } } },
          '404': { $ref: '#/components/responses/NotFound' },
          '400': { $ref: '#/components/responses/BadRequest' }
        }
      }
    },
    '/employees/{employeeId}/status': {
      get: {
        tags: ['requirements'],
        summary: 'Get employee status (submitted vs. pending)',
        parameters: [{ $ref: '#/components/parameters/EmployeeId' }],
        responses: {
          '200': { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/EmployeeStatus' } } } },
          '404': { $ref: '#/components/responses/NotFound' }
        }
      }
    },
    '/employees/{employeeId}/documents': {
      post: {
        tags: ['documents'],
        summary: 'Submit document for employee and type',
        parameters: [{ $ref: '#/components/parameters/EmployeeId' }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/SubmitDocumentInput' } } } },
        responses: {
          '200': {
            description: 'OK',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    requirement: { $ref: '#/components/schemas/EmployeeDocumentRequirement' },
                    document: { $ref: '#/components/schemas/Document' }
                  },
                  required: ['requirement', 'document']
                }
              }
            }
          },
          '400': { $ref: '#/components/responses/BadRequest' }
        }
      }
    },
    '/pending-documents': {
      get: {
        tags: ['pending'],
        summary: 'Global pending list',
        parameters: [
          { name: 'employeeId', in: 'query', schema: { $ref: '#/components/schemas/UUID' } },
          { name: 'documentTypeId', in: 'query', schema: { $ref: '#/components/schemas/UUID' } },
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1 } },
          { name: 'pageSize', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100 } },
          { name: 'offset', in: 'query', schema: { type: 'integer', minimum: 0 } }
        ],
        responses: {
          '200': {
            description: 'OK',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    items: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          employeeId: { $ref: '#/components/schemas/UUID' },
                          employeeName: { type: 'string' },
                          documentTypeId: { $ref: '#/components/schemas/UUID' },
                          documentTypeName: { type: 'string' },
                          hiredAt: { type: 'string', format: 'date-time' }
                        },
                        required: ['employeeId', 'employeeName', 'documentTypeId', 'documentTypeName', 'hiredAt']
                      }
                    },
                    page: { type: 'integer' },
                    pageSize: { type: 'integer' },
                    total: { type: 'integer' }
                  },
                  required: ['items', 'page', 'pageSize', 'total']
                }
              }
            }
          }
        }
      }
    }
  },
  components: {
    securitySchemes: {
      BearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
    },
    schemas: {
      UUID: { type: 'string', format: 'uuid', example: '11111111-1111-1111-1111-111111111111' },
      Employee: {
        type: 'object',
        properties: {
          employeeId: { $ref: '#/components/schemas/UUID' },
          name: { type: 'string' },
          documentCpf: { type: 'string', example: '12345678909' },
          hiredAt: { type: 'string', format: 'date-time' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' }
        },
        required: ['employeeId', 'name', 'documentCpf', 'hiredAt', 'createdAt', 'updatedAt']
      },
      CreateEmployeeInput: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          documentCpf: { type: 'string' },
          hiredAt: { type: 'string', format: 'date-time' }
        },
        required: ['name', 'documentCpf', 'hiredAt']
      },
      UpdateEmployeeInput: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          documentCpf: { type: 'string' },
          hiredAt: { type: 'string', format: 'date-time' }
        }
      },
      DocumentType: {
        type: 'object',
        properties: {
          documentTypeId: { $ref: '#/components/schemas/UUID' },
          name: { type: 'string' },
          active: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' }
        },
        required: ['documentTypeId', 'name', 'active', 'createdAt', 'updatedAt']
      },
      CreateDocumentTypeInput: { type: 'object', properties: { name: { type: 'string' } }, required: ['name'] },
      UpdateDocumentTypeInput: {
        type: 'object',
        properties: { name: { type: 'string' }, active: { type: 'boolean' } }
      },
      EmployeeDocumentRequirement: {
        type: 'object',
        properties: {
          employeeDocumentRequirementId: { $ref: '#/components/schemas/UUID' },
          employeeId: { $ref: '#/components/schemas/UUID' },
          documentTypeId: { $ref: '#/components/schemas/UUID' },
          status: { type: 'string', enum: ['pending', 'submitted'] },
          submittedAt: { type: 'string', format: 'date-time', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' }
        },
        required: ['employeeDocumentRequirementId', 'employeeId', 'documentTypeId', 'status', 'createdAt', 'updatedAt']
      },
      Document: {
        type: 'object',
        properties: {
          documentId: { $ref: '#/components/schemas/UUID' },
          employeeId: { $ref: '#/components/schemas/UUID' },
          documentTypeId: { $ref: '#/components/schemas/UUID' },
          metadata: { type: 'object', additionalProperties: true, nullable: true },
          submittedAt: { type: 'string', format: 'date-time' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' }
        },
        required: ['documentId', 'employeeId', 'documentTypeId', 'submittedAt', 'createdAt', 'updatedAt']
      },
      SubmitDocumentInput: {
        type: 'object',
        properties: {
          documentTypeId: { $ref: '#/components/schemas/UUID' },
          metadata: { type: 'object', additionalProperties: true, nullable: true }
        },
        required: ['documentTypeId']
      },
      UpdateRequirementsBatchInput: {
        type: 'object',
        properties: {
          add: { type: 'array', items: { $ref: '#/components/schemas/UUID' } },
          remove: { type: 'array', items: { $ref: '#/components/schemas/UUID' } }
        }
      },
      EmployeeStatus: {
        type: 'object',
        properties: {
          employee: { $ref: '#/components/schemas/Employee' },
          submitted: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                documentTypeId: { $ref: '#/components/schemas/UUID' },
                name: { type: 'string' },
                submittedAt: { type: 'string', format: 'date-time' }
              },
              required: ['documentTypeId', 'name', 'submittedAt']
            }
          },
          pending: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                documentTypeId: { $ref: '#/components/schemas/UUID' },
                name: { type: 'string' }
              },
              required: ['documentTypeId', 'name']
            }
          }
        },
        required: ['employee', 'submitted', 'pending']
      },
      ErrorResponse: {
        type: 'object',
        properties: { code: { type: 'string' }, message: { type: 'string' } },
        required: ['code', 'message']
      }
    },
    parameters: {
      EmployeeId: { name: 'employeeId', in: 'path', required: true, schema: { $ref: '#/components/schemas/UUID' } },
      DocumentTypeId: { name: 'typeId', in: 'path', required: true, schema: { $ref: '#/components/schemas/UUID' } }
    },
    responses: {
      BadRequest: { description: 'Bad request', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
      NotFound: { description: 'Not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
      Conflict: { description: 'Conflict', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
      UnprocessableEntity: {
        description: 'Unprocessable entity',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } }
      }
    }
  }
};

function docsHtml(): string {
  const specUrl = '/openapi.json';
  // Using Swagger UI via CDN to avoid local dependency
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>API Docs</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.11.6/swagger-ui.css" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5.11.6/swagger-ui-bundle.js"></script>
    <script>
      window.onload = () => {
        window.ui = SwaggerUIBundle({ url: '${specUrl}', dom_id: '#swagger-ui' });
      }
    </script>
  </body>
 </html>`;
}

export function mountOpenApi(app: Application): void {
  app.get('/openapi.json', (_req: Request, res: Response) => {
    res.status(200).json(openApiSpec);
  });
  app.get('/docs', (_req: Request, res: Response) => {
    res.status(200).type('text/html').send(docsHtml());
  });
}
