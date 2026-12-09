const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const isPlainObject = require('lodash/isPlainObject');

const METHODS = ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace'];
const MAX_ERRORS = 20;
const SPEC_ID = 'spec';

const escapePointer = (segment) => encodeURIComponent(String(segment).replace(/~/g, '~0').replace(/\//g, '~1'));
const pointerOf = (segments) => `#/${segments.map(escapePointer).join('/')}`;

const resolveRef = (spec, value) => {
  if (!isPlainObject(value) || typeof value.$ref !== 'string' || !value.$ref.startsWith('#/')) return value;
  return value.$ref.slice(2).split('/').reduce((node, segment) => node?.[segment.replace(/~1/g, '/').replace(/~0/g, '~')], spec);
};

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// '/users/{id}' -> a pattern where each {variable} stands for one segment.
const templatePattern = (template) => escapeRegExp(template.replace(/\/+$/, '')).replace(/\\\{[^/]+?\\\}/g, '[^/]+');

// The base paths the spec puts in front of its paths: those of its servers (OpenAPI 3) or its basePath (Swagger 2), and none.
const basePatternsOf = (spec) => {
  const servers = (Array.isArray(spec.servers) ? spec.servers : []).map((server) => server?.url).filter((url) => typeof url === 'string');
  const bases = [...servers, typeof spec.basePath === 'string' ? spec.basePath : '']
    .map((url) => url.replace(/^[^/]*:\/\/[^/]*/, '').split(/[?#]/)[0]);
  return [...new Set(['', ...bases].map(templatePattern))];
};

// The operation of the spec a request went to: its url path is a base path of the spec followed by the path of the
// operation. Of several that fit, the one with the most fixed text wins ('/users/me' before '/users/{id}').
const findOperation = (spec, method, url) => {
  let pathname;
  try {
    pathname = decodeURI(new URL(url).pathname);
  } catch {
    return null;
  }
  const wanted = method.toLowerCase();
  const bases = basePatternsOf(spec);
  const candidates = Object.entries(isPlainObject(spec.paths) ? spec.paths : {})
    .filter(([template, item]) => isPlainObject(item) && isPlainObject(item[wanted])
      && bases.some((base) => new RegExp(`^${base}${templatePattern(template)}/?$`).test(pathname)))
    .map(([template]) => ({ template, fixed: template.replace(/\{[^/]+?\}/g, '').length }))
    .sort((a, b) => b.fixed - a.fixed);
  return candidates.length ? candidates[0].template : null;
};

// The JSON schema documented for a status (exact, then 2XX-style, then default), as the path of segments to it in the spec.
const responseSchemaPath = (spec, template, method, status) => {
  const responses = spec.paths[template][method.toLowerCase()].responses;
  if (!isPlainObject(responses)) return null;
  const code = String(status);
  const key = [code, `${code[0]}XX`, `${code[0]}xx`, 'default'].find((candidate) => candidate in responses);
  if (!key) return null;
  const base = ['paths', template, method.toLowerCase(), 'responses', key];
  const response = responses[key];
  const resolved = resolveRef(spec, response);
  if (!isPlainObject(resolved)) return null;
  // the response itself may be a $ref (to components.responses); its schema is then reached through that ref
  const responseBase = resolved === response ? base : response.$ref.slice(2).split('/').map((segment) => segment.replace(/~1/g, '/').replace(/~0/g, '~'));
  // Swagger 2 puts the schema on the response, OpenAPI 3 under its JSON media type
  if (isPlainObject(resolved.schema)) return [...responseBase, 'schema'];
  const mediaType = Object.keys(isPlainObject(resolved.content) ? resolved.content : {}).find((type) => /\bjson\b|\+json/i.test(type));
  return mediaType && isPlainObject(resolved.content[mediaType].schema) ? [...responseBase, 'content', mediaType, 'schema'] : null;
};

const validators = new WeakMap();

// One Ajv per spec, holding the whole spec so the $refs of a schema resolve in it.
const ajvFor = (spec) => {
  if (!validators.has(spec)) {
    // OpenAPI schemas are JSON Schema with extra keywords (nullable, discriminator, example...): they are not rejected
    const ajv = new Ajv({ allErrors: true, strict: false, validateSchema: false, logger: false });
    addFormats(ajv);
    ajv.addSchema(spec, SPEC_ID);
    validators.set(spec, { ajv, compiled: new Map() });
  }
  return validators.get(spec);
};

const bodyOf = (data) => {
  if (typeof data !== 'string') return data;
  try {
    return JSON.parse(data);
  } catch {
    return undefined;
  }
};

const describeError = (error) => {
  if (error.keyword === 'required') return { path: `${error.instancePath}/${error.params.missingProperty}`, message: 'is missing (required by the spec)' };
  return { path: error.instancePath || '(body)', message: error.message };
};

/**
 * The response checked against the schema its operation documents in an OpenAPI (or Swagger 2) spec:
 * { operation: 'GET /users/{id}', errors: [{ path, message }] }, with no errors when it matches.
 * Null when there is nothing to check: no operation of the spec fits, it documents no JSON schema for the status,
 * the body is not JSON, or the schema cannot be compiled.
 */
const checkResponseContract = (spec, { method, url, status, data }) => {
  if (!isPlainObject(spec) || !METHODS.includes(String(method).toLowerCase()) || !Number.isInteger(status)) return null;
  const template = findOperation(spec, method, url);
  if (!template) return null;
  const schemaPath = responseSchemaPath(spec, template, method, status);
  const body = bodyOf(data);
  if (!schemaPath || body === undefined) return null;

  const { ajv, compiled } = ajvFor(spec);
  const pointer = pointerOf(schemaPath);
  if (!compiled.has(pointer)) {
    try {
      compiled.set(pointer, ajv.compile({ $ref: `${SPEC_ID}${pointer}` }));
    } catch (error) {
      console.warn(`[OpenAPI contract] Cannot check ${method.toUpperCase()} ${template}: ${error.message}`);
      compiled.set(pointer, null);
    }
  }
  const validate = compiled.get(pointer);
  if (!validate) return null;
  validate(body);
  return { operation: `${method.toUpperCase()} ${template}`, errors: (validate.errors || []).slice(0, MAX_ERRORS).map(describeError) };
};

module.exports = { checkResponseContract };
