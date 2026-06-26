import { Router } from 'express';
import { z } from '@/openapi/zod';
import { registry } from '@/openapi/registry';
import { Collection, type IIdentifiable } from '@/core/store';
import { dataEnvelope, errorSchema, listEnvelope, ok, okList } from '@/core/envelope';
import { listQuerySchema, paginate } from '@/core/pagination';
import { validateBody } from '@/core/validate';
import { resourceIndex } from '@/core/registry-index';
import { HttpException } from '@/exceptions/HttpException';

export interface ICrudConfig<T extends IIdentifiable> {
  /** Plural resource name, e.g. 'users'. Becomes the path /users. */
  name: string;
  /** Singular PascalCase component name for OpenAPI, e.g. 'User'. */
  component: string;
  /** Entity definition from defineEntity(). */
  entity: { schema: z.ZodObject<z.ZodRawShape>; input: z.ZodObject<z.ZodRawShape> };
  /** Faker factory producing one full entity (incl. id + createdAt). */
  fake: () => T;
  /** Initial row count seeded at boot. Default 20. */
  seed?: number;
  /** OpenAPI tag (groups endpoints in Swagger UI). Defaults to name. */
  tag?: string;
  /** Override the mount path. Defaults to /<name>. */
  path?: string;
}

export interface ICrudResource<T extends IIdentifiable> {
  router: Router;
  store: Collection<T>;
  path: string;
  name: string;
}

/**
 * Generates a full REST resource — GET list (paginated/filtered), GET :id,
 * POST, PUT, DELETE — backed by an in-memory store with faker dummy data, plus
 * the matching OpenAPI path definitions. One call = a working mock resource.
 * @param {ICrudConfig<T>} cfg - The resource configuration.
 * @returns {ICrudResource<T>} The router, store handle, path, and name.
 */
export const createCrudResource = <T extends IIdentifiable>(
  cfg: ICrudConfig<T>,
): ICrudResource<T> => {
  const { name, component, entity, fake, seed = 20 } = cfg;
  const tag = cfg.tag ?? name;
  const path = cfg.path ?? `/${name}`;

  const store = new Collection<T>(name, fake, seed);
  const router = Router();

  const Entity = registry.register(component, entity.schema);
  const idParam = z.object({
    id: z.string().openapi({ example: '7c9e6679-7425-40de-944b-e07fc1f90ae7' }),
  });
  const jsonError = {
    description: 'Error',
    content: { 'application/json': { schema: errorSchema } },
  };

  // GET /<name> — list (paginated, filterable, sortable)
  registry.registerPath({
    method: 'get',
    path,
    tags: [tag],
    summary: `List ${name}`,
    request: { query: listQuerySchema },
    responses: {
      200: {
        description: `Paginated ${name}`,
        content: { 'application/json': { schema: listEnvelope(Entity) } },
      },
    },
  });
  router.get(path, (req, res) => {
    if (String(req.query._empty) === 'true') {
      res.json(okList([], { page: 1, pageSize: 0, total: 0, totalPages: 0 }));

      return;
    }
    const { data, meta } = paginate(
      store.list() as Array<Record<string, unknown>>,
      req.query as Record<string, unknown>,
    );
    res.json(okList(data, meta));
  });

  // GET /<name>/:id
  registry.registerPath({
    method: 'get',
    path: `${path}/{id}`,
    tags: [tag],
    summary: `Get a ${component} by id`,
    request: { params: idParam },
    responses: {
      200: {
        description: component,
        content: { 'application/json': { schema: dataEnvelope(Entity) } },
      },
      404: jsonError,
    },
  });
  router.get(`${path}/:id`, (req, res) => {
    const item = store.get(String(req.params.id));
    if (!item) {
      throw new HttpException(404, `${component} '${String(req.params.id)}' not found`);
    }
    res.json(ok(item));
  });

  // POST /<name>
  registry.registerPath({
    method: 'post',
    path,
    tags: [tag],
    summary: `Create a ${component}`,
    request: {
      body: { required: true, content: { 'application/json': { schema: entity.input } } },
    },
    responses: {
      201: {
        description: 'Created',
        content: { 'application/json': { schema: dataEnvelope(Entity) } },
      },
      400: jsonError,
    },
  });
  router.post(path, validateBody(entity.input), (req, res) => {
    const created = store.create(req.body as Omit<T, 'id' | 'createdAt'>);
    res.status(201).json(ok(created));
  });

  // PUT /<name>/:id
  registry.registerPath({
    method: 'put',
    path: `${path}/{id}`,
    tags: [tag],
    summary: `Replace a ${component}`,
    request: {
      params: idParam,
      body: { required: true, content: { 'application/json': { schema: entity.input } } },
    },
    responses: {
      200: {
        description: 'Updated',
        content: { 'application/json': { schema: dataEnvelope(Entity) } },
      },
      400: jsonError,
      404: jsonError,
    },
  });
  router.put(`${path}/:id`, validateBody(entity.input), (req, res) => {
    const updated = store.update(String(req.params.id), req.body as Omit<T, 'id' | 'createdAt'>);
    if (!updated) {
      throw new HttpException(404, `${component} '${String(req.params.id)}' not found`);
    }
    res.json(ok(updated));
  });

  // DELETE /<name>/:id
  registry.registerPath({
    method: 'delete',
    path: `${path}/{id}`,
    tags: [tag],
    summary: `Delete a ${component}`,
    request: { params: idParam },
    responses: { 204: { description: 'Deleted' }, 404: jsonError },
  });
  router.delete(`${path}/:id`, (req, res) => {
    const removed = store.remove(String(req.params.id));
    if (!removed) {
      throw new HttpException(404, `${component} '${String(req.params.id)}' not found`);
    }
    res.status(204).send();
  });

  resourceIndex.push({ kind: 'crud', name, path });

  return { name, path, router, store };
};
