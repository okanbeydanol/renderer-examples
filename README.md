# Mock API for Flutter development

A small Express 5 + TypeScript server that serves **realistic dummy data** over a
clean REST contract, so the Flutter app can be built and tested **before the real
backend exists**. It also exports an **OpenAPI spec** — hand that to whoever builds
the real backend so both sides match.

> This project has nothing to do with the real backend implementation. It defines
> the **shape** of the API (endpoints, request/response JSON) and serves fake data
> for every endpoint. The real backend is written separately and should conform to
> the exported spec.

---

## Quick start

```bash
npm install
cp .env.example .env.development.local   # already present; edit if needed
npm run dev                              # http://localhost:4000
```

Then open:

- **http://localhost:4000/docs** — Swagger UI (browse + try every endpoint)
- **http://localhost:4000/** — JSON index of available resources
- **http://localhost:4000/openapi.json** — the raw spec (the contract)

Run `npm run smoke` any time to confirm the whole server still behaves.

---

## The response contract

Every endpoint answers in one of three shapes. **This is what the real backend must
mirror**, and what your Dart models should expect:

```jsonc
// single item            GET /users/:id , POST /users
{ "data": { "id": "…", "name": "…", … } }

// list (paginated)       GET /users
{ "data": [ … ], "meta": { "page": 1, "pageSize": 20, "total": 137, "totalPages": 7 } }

// error (any 4xx/5xx)
{ "error": { "code": "NOT_FOUND", "message": "User '42' not found", "details": [ … ] } }
```

HTTP status codes are used normally (200/201/204/400/404/500). The `details` array
on errors is present for validation failures (`code: "VALIDATION_ERROR"`).

---

## Built-in endpoints

| Method | Path              | Notes                                              |
| ------ | ----------------- | -------------------------------------------------- |
| GET    | `/users`          | List (paginated, filterable, sortable)             |
| GET    | `/users/:id`      | One user, or 404                                   |
| POST   | `/users`          | Create (validated)                                 |
| PUT    | `/users/:id`      | Replace                                            |
| DELETE | `/users/:id`      | Delete (204)                                       |
| …      | `/products…`      | Same CRUD set for products                         |
| GET    | `/example/time`   | Custom (non-CRUD) handler demo                     |
| POST   | `/example/echo`   | Custom handler that validates + echoes the body    |
| GET    | `/` `/health`     | Index / health check                               |
| POST   | `/__reset`        | Reset all in-memory data back to fresh seed        |

### List query params

```
GET /users?page=2&pageSize=10&sort=createdAt:desc&role=admin
```

- `page`, `pageSize` (max 100), `sort=field:asc|desc`
- any other key is a **case-insensitive substring filter** on that field (`?name=ada`)

```bash
curl localhost:4000/users
curl "localhost:4000/products?pageSize=5&sort=price:desc"
curl -X POST localhost:4000/users -H 'content-type: application/json' \
  -d '{"name":"Ada","email":"ada@x.com","role":"admin","isActive":true,"avatarUrl":"https://i.pravatar.cc/150"}'
```

---

## Simulating slow networks & errors (test your loading / error UI)

No backend code needed — these work on **any** endpoint:

| What                | How                                                            |
| ------------------- | ------------------------------------------------------------- |
| Add latency         | `?_delay=1500` or header `X-Mock-Delay: 1500` (ms)            |
| Force an error      | `?_status=500` or header `X-Mock-Status: 500`                 |
| Empty list          | `?_empty=true`                                                 |
| Baseline latency    | `MOCK_LATENCY_MS=800` in the env file (applies to everything) |

```bash
curl "localhost:4000/users?_delay=2000"     # 2s slow response
curl -i "localhost:4000/users?_status=503"  # forced 503 error envelope
curl "localhost:4000/users?_empty=true"     # empty list (test empty state)
```

---

## Adding a new endpoint (the main thing your team does)

### Fast path — a full CRUD resource

```bash
npm run gen:resource Order
```

This scaffolds `src/resources/orders/` with three files. Edit the fields, then
register it in [src/server.ts](src/server.ts) as the generator tells you:

```ts
import { ordersRoute } from '@/resources/orders/orders.routes';
const app = App([usersRoute, productsRoute, exampleRoute, ordersRoute]);
```

That's it — you now have `GET/POST/PUT/DELETE /orders`, dummy data, validation, and
OpenAPI docs. Look at `src/resources/users/` as the reference. Each resource is 3 files:

- **`*.schema.ts`** — the single source of truth (one Zod schema → TS type +
  validation + dummy-data target + OpenAPI). `id` and `createdAt` are added for you.
- **`*.fake.ts`** — a faker factory returning one realistic row.
- **`*.routes.ts`** — one `createCrudResource(...)` call.

```ts
// orders.schema.ts
export const order = defineEntity({
  status: z.enum(['open', 'paid', 'shipped']).openapi({ example: 'open' }),
  total: z.number().openapi({ example: 49.99 }),
});
export type Order = z.infer<typeof order.schema>;
```

### Custom path — a non-CRUD endpoint

When you need custom logic, write a normal Express handler and register its OpenAPI
path by hand. See [src/resources/example/example.routes.ts](src/resources/example/example.routes.ts)
for the pattern (`/example/time`, `/example/echo`).

---

## Handing the contract to the backend team

The server **is** the spec. Two ways to share it:

```bash
npm run spec:export          # writes openapi.json (the contract file)
```

…or just point them at the running server's `GET /openapi.json` / `GET /docs`.

### Optional: generate a typed Dart client for the app

```bash
npm run gen:dart-client      # exports the spec, then runs openapi-generator (dart-dio)
```

Output lands in `clients/dart/`. Requires Java (the generator runs via `npx
@openapitools/openapi-generator-cli`). This gives the Flutter app a ready-made,
typed API client instead of hand-writing HTTP calls.

---

## Connecting from Flutter

CORS is fully open. Base URL depends on where the app runs:

| Where the app runs            | Base URL                          |
| ----------------------------- | --------------------------------- |
| Web / desktop / iOS simulator | `http://localhost:4000`           |
| Android emulator              | `http://10.0.2.2:4000`            |
| Physical device (same Wi-Fi) | `http://<your-LAN-IP>:4000`    |
| Remote teammates          | a tunnel (ngrok / Cloudflare) or the Docker deploy below |

---

## Running for the whole team (Docker)

```bash
docker compose up --build        # serves on :4000
```

Deploy that anywhere reachable, or expose your local instance with a tunnel
(`ngrok http 4000`) so teammates and devices hit the same mock.

---

## Dummy data behavior

- **Stateful in-memory.** POST/PUT/DELETE mutate the store, so flows work
  (create → it shows up in the list). Data **resets on restart**.
- **Reset on demand:** `POST /__reset` restores every resource to its fresh seed
  without restarting.
- **Reproducible:** set `FAKER_SEED` (default `42`) so the seed data is identical
  every boot. Clear it for fresh random data each time.
- Seed counts are per-resource (the `seed:` option in each `*.routes.ts`).

---

## Scripts

| Script                   | Does                                                       |
| ------------------------ | ---------------------------------------------------------- |
| `npm run dev`            | Watch mode (nodemon + ts-node)                             |
| `npm run build`          | `tsc` + `tsc-alias` → `dist/`                              |
| `npm start`              | Run the built server                                       |
| `npm run smoke`          | Boot + assert every endpoint behaves                       |
| `npm run gen:resource X` | Scaffold a new CRUD resource                               |
| `npm run spec:export`    | Write `openapi.json` (the contract)                        |
| `npm run gen:dart-client`| Export spec + generate a Dart/Dio client (needs Java)      |
| `npm run lint(:fix)`     | ESLint over `src/`                                         |

---

## Project layout

```
src/
├─ server.ts                 # registers resources, starts the app
├─ app.ts                    # middleware, mock-controls, /docs, /openapi.json, /__reset, seeding
├─ socket.ts                 # Socket.IO (ping/echo example events)
├─ config/index.ts           # env vars
├─ openapi/                  # zod.ts (patched z), registry.ts, document.ts (spec builder)
├─ core/
│  ├─ resource.ts            # defineEntity(): one schema -> type+validation+docs
│  ├─ crud-factory.ts        # createCrudResource(): a full REST resource in one call
│  ├─ store.ts               # in-memory Collection<T> + reset
│  ├─ envelope.ts            # response shapes (data / list+meta / error)
│  ├─ validate.ts            # Zod body-validation middleware
│  ├─ pagination.ts          # page/sort/filter
│  ├─ mock-controls.ts       # latency / forced-error / empty injection
│  └─ registry-index.ts      # the GET / resource listing
├─ resources/
│  ├─ users/   (schema, fake, routes)   # CRUD example
│  ├─ products/(schema, fake, routes)   # CRUD example
│  └─ example/ example.routes.ts        # custom non-CRUD example
├─ middlewares/error.middleware.ts      # turns errors into the error envelope
├─ exceptions/HttpException.ts          # throw new HttpException(404, '…')
└─ utils/logger.ts                      # winston console logger + morgan stream
```

See [CLAUDE.md](CLAUDE.md) for the architecture rationale and conventions.
