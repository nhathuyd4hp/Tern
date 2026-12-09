const { checkResponseContract } = require('./openapi-contract');

const user = {
  type: 'object',
  required: ['id', 'name'],
  properties: { id: { type: 'integer' }, name: { type: 'string' }, email: { type: 'string', format: 'email', nullable: true } }
};

const openapi = {
  openapi: '3.0.3',
  servers: [{ url: 'https://api.example.com/v1' }],
  paths: {
    '/users/{id}': {
      get: {
        responses: {
          '200': { description: 'ok', content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
          '4XX': { $ref: '#/components/responses/Problem' }
        }
      }
    },
    '/users/me': { get: { responses: { 200: { description: 'ok', content: { 'application/json': { schema: { type: 'object', required: ['me'] } } } } } } },
    '/report': { get: { responses: { 200: { description: 'csv', content: { 'text/csv': { schema: { type: 'string' } } } } } } }
  },
  components: {
    schemas: { User: user },
    responses: { Problem: { description: 'problem', content: { 'application/problem+json': { schema: { type: 'object', required: ['title'] } } } } }
  }
};

const check = (spec, overrides) => checkResponseContract(spec, { method: 'get', url: 'https://api.example.com/v1/users/7', status: 200, data: { id: 7, name: 'Ann' }, ...overrides });

describe('checkResponseContract', () => {
  it('finds no problem in a response that matches the schema of its operation', () => {
    expect(check(openapi)).toEqual({ operation: 'GET /users/{id}', errors: [] });
    expect(check(openapi, { data: '{"id":7,"name":"Ann","email":null}' })).toEqual({ operation: 'GET /users/{id}', errors: [] });
  });

  it('lists the fields of the body that differ from the spec', () => {
    expect(check(openapi, { data: { id: '7', email: 'not-an-email' } })).toEqual({
      operation: 'GET /users/{id}',
      errors: [
        { path: '/name', message: 'is missing (required by the spec)' },
        { path: '/id', message: 'must be integer' },
        { path: '/email', message: 'must match format "email"' }
      ]
    });
  });

  it('picks the most precise path, and a schema behind a response $ref and a 4XX range', () => {
    expect(check(openapi, { url: 'https://api.example.com/v1/users/me', data: {} })).toEqual({ operation: 'GET /users/me', errors: [{ path: '/me', message: 'is missing (required by the spec)' }] });
    expect(check(openapi, { status: 404, data: { title: 'Not found' } })).toEqual({ operation: 'GET /users/{id}', errors: [] });
  });

  it('checks nothing when the spec has no operation or JSON schema for the response, or the body is not JSON', () => {
    expect(check(openapi, { url: 'https://api.example.com/v1/orders/7' })).toBeNull();
    expect(check(openapi, { url: 'https://api.example.com/other/users/7' })).toBeNull();
    expect(check(openapi, { method: 'post' })).toBeNull();
    expect(check(openapi, { status: 500 })).toBeNull();
    expect(check(openapi, { url: 'https://api.example.com/v1/report', data: 'a,b' })).toBeNull();
    expect(check(openapi, { data: '<html>' })).toBeNull();
    expect(check(openapi, { url: 'not a url' })).toBeNull();
  });

  it('reads a Swagger 2 spec, its basePath and definitions', () => {
    const swagger = {
      swagger: '2.0',
      basePath: '/api',
      paths: { '/pets/{id}': { get: { responses: { 200: { description: 'ok', schema: { $ref: '#/definitions/Pet' } } } } } },
      definitions: { Pet: { type: 'object', properties: { tag: { type: 'string' } } } }
    };
    expect(check(swagger, { url: 'http://localhost:3000/api/pets/1', data: { tag: 3 } })).toEqual({ operation: 'GET /pets/{id}', errors: [{ path: '/tag', message: 'must be string' }] });
  });
});
