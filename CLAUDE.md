# CLAUDE.md — mock API skeleton

A mock REST API (Express 5 + TypeScript + Socket.IO) that serves faker-generated
dummy data so a Flutter frontend can be developed before the real backend exists.
It is **not** the real backend. Its job is to (a) serve believable data for every
endpoint and (b) **export an OpenAPI spec that acts as the contract** the real
backend is built to. See [README.md](README.md) for the developer-facing guide.

## Core principle: one schema, four outputs

Each resource defines its shape once, as a Zod schema. Everything else is derived,
so the served data, the validation, the TS types, and the exported spec can never
drift apart:

```
Zod schema ──┬─> z.infer            -> TypeScript types
             ├─> validateBody       -> request validation (400 envelope)
             ├─> faker factory       -> dummy data (hand-written, typed to the schema)
             └─> zod-to-openapi      -> /openapi.json + /docs (the contract)
```

This is why the stack uses **Zod** (4.x) + **@asteasolutions/zod-to-openapi** (8.x)
rather than `express-validator` + hand-written interfaces: a single source of truth
is what makes the exported contract trustworthy.

> Caveat for whoever relies on this: the OpenAPI file only prevents integration
> rework if the real backend team actually agrees to build to it. The artifact is
> necessary but not sufficient — get that buy-in.

## Architecture / where things live

- `src/server.ts` — registers resource route modules and calls `App(...).listen()`.
  Importing a resource module is what registers its OpenAPI definitions.
- `src/app.ts` — middleware, the `mockControls` injector, the meta routes
  (`/`, `/health`, `/__reset`), `/docs` + `/openapi.json`, faker seeding, and the
  error envelope. Order in `listen()`: seed → middleware → meta → routes → docs →
  404 → error handler.
- `src/openapi/`
  - `zod.ts` — imports `z`, runs `extendZodWithOpenApi(z)`, re-exports `z`. **Every
    schema file imports `z` from here**, never from `'zod'`, so `.openapi()` exists.
  - `registry.ts` — the shared `OpenAPIRegistry`.
  - `document.ts` — `buildOpenApiDocument()`; called at server start (after all
    resources are imported) so the registry is fully populated.
- `src/core/`
  - `resource.ts` — `defineEntity(shape)` → `{ schema, input }`. Adds `id` +
    `createdAt` to the full schema; `input` is the create/update shape.
  - `crud-factory.ts` — `createCrudResource(cfg)` builds the router (list/get/
    create/update/delete) **and** registers the matching OpenAPI paths. One call =
    one working mock resource.
  - `store.ts` — generic in-memory `Collection<T>` (Map-backed CRUD) + the
    `collections[]` registry + `seedAllCollections()` / `resetAllCollections()`.
  - `envelope.ts` — the response contract: `ok`, `okList`, `fail` runtime helpers
    and the `dataEnvelope` / `listEnvelope` / `errorSchema` / `metaSchema` Zod
    schemas used in OpenAPI responses.
  - `validate.ts` — `validateBody(schema)` middleware (Zod → 400 envelope).
  - `pagination.ts` — `paginate()` (page/pageSize/sort/per-field filter) + the
    `listQuerySchema` documented on list endpoints.
  - `mock-controls.ts` — global middleware for `?_delay` / `X-Mock-Delay`,
    `?_status` / `X-Mock-Status`, and the `MOCK_LATENCY_MS` baseline. (`?_empty` is
    handled in the CRUD list handler.)
  - `registry-index.ts` — `resourceIndex[]`, surfaced at `GET /`.
- `src/utils/logger.ts` — winston console logger + the morgan stream adapter.
- `src/resources/<name>/` — one folder per resource: `*.schema.ts`, `*.fake.ts`,
  `*.routes.ts`. `users` + `products` are CRUD examples; `example` is the
  hand-written non-CRUD pattern.
- `src/middlewares/error.middleware.ts` — maps thrown `HttpException`s to the
  `{ error: { code, message } }` envelope. Express 5 forwards thrown errors from
  handlers automatically (no async wrapper needed).
- `scripts/` — `gen-resource.ts` (scaffold), `export-openapi.ts` (`spec:export`),
  `smoke.ts` (`smoke`). Run via `ts-node` (transpile-only, see tsconfig).

## Adding a resource

1. `npm run gen:resource <Name>` (singular PascalCase) → creates
   `src/resources/<plural>/` with schema + fake + routes.
2. Fill in the schema fields and the faker factory.
3. Register the exported `<plural>Route` in `src/server.ts`'s `App([...])` array.

For a non-CRUD endpoint, copy `src/resources/example/example.routes.ts`: write the
Express handler and call `registry.registerPath({...})` yourself.

## Conventions

- TypeScript strict, ES2022, NodeNext. Path alias `@/*` → `src/*` (plus
  `@config`, `@middlewares`, `@types`, `@utils`, `@exceptions`).
- **Interfaces are `I`-prefixed** (`IMeta`, `ICrudConfig`, `IIdentifiable`) — enforced
  by `@typescript-eslint/naming-convention`.
- `sort-keys` is **disabled** for this project (see the override at the bottom of
  `eslint.config.mjs`): alphabetical object keys fight fast authoring and break
  generated scaffolds, with no correctness benefit. The rest of the strict config
  (jsdoc, capitalized-comments, no-plusplus, prettier) is on — `npm run lint` is
  expected to pass clean.
- Response bodies always use the envelopes in `core/envelope.ts`.
- Schema files import `z` from `@/openapi/zod` (never `'zod'`).

## Gotchas

- **Registration is import-time.** A resource's OpenAPI paths/components register
  when its module is imported. If it isn't imported in `server.ts`, it won't appear
  in the spec (and won't be mounted). `scripts/export-openapi.ts` imports the
  resources explicitly for the same reason.
- **Seeding order.** `faker.seed()` runs before `seedAllCollections()` in
  `app.ts` `listen()`. Collections don't seed at construction — they seed there, so
  the seed is deterministic when `FAKER_SEED` is set.
- **Express 5 params.** `req.params.id` is coerced with `String(...)` in the CRUD
  factory because the typed value isn't reliably `string` across handlers.
- **Zod 4 string formats** use the top-level helpers: `z.email()`, `z.url()` (not
  the deprecated `z.string().email()`).
- Data is in-memory and resets on restart; the process must stay up for state to
  persist within a session. Use `POST /__reset` to reset without restarting.

## Commands

- `npm run dev` — watch mode
- `npm run build` / `npm start` — compile to `dist/` / run it
- `npm run smoke` — boots the server and asserts every endpoint behavior
- `npm run spec:export` — write `openapi.json`
- `npm run gen:resource <Name>` — scaffold a resource
- `npm run gen:dart-client` — export spec + generate a Dart/Dio client (needs Java)
- `npm run lint` / `npm run lint:fix` — ESLint over `src/`

## Auth

There is intentionally **no auth** — all endpoints are open. If the real API needs
auth later, add a middleware that checks an `Authorization` header and register a
`securityScheme` in `openapi/document.ts` so the spec reflects it.
