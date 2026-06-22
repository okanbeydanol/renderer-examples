# CLAUDE.md

Minimal Express 5 + TypeScript + Socket.IO API skeleton. See `README.md` for setup
and the full layout.

## Architecture

Request flow: `server.ts` registers route modules → `app.ts` wires middleware,
routes, a 404 handler, and the error middleware (last) → routes map paths to
controllers → controllers validate input, do work, and respond → thrown errors
bubble through `asyncHandler` to `error.middleware.ts`.

- `src/server.ts` — entry point; `App([exampleRoute])`.
- `src/app.ts` — Express + middleware + Socket.IO (via `socket.ts`), then `listen()`.
- `src/socket.ts` — Socket.IO server sharing the HTTP server; example `ping`/`echo` events.
- `src/controllers/` — one file per resource; pure request→response logic.
- `src/routes/` — each exports `{ path, route }` (the `IRoute` contract).
- `src/validators/` — express-validator chains run before controllers.
- `src/middlewares/error.middleware.ts` — converts errors into JSON `{ status, message }`.
- `src/exceptions/HttpException.ts` — `throw new HttpException(status, message)`.
- `src/utils/async-handler.ts` — wraps async handlers so rejections reach `next(err)`.
- `src/types/` — TS contracts; controller request/response shapes under `IControllers/`.

## Conventions

- TypeScript strict, ES2022, NodeNext. Path aliases in `tsconfig.json`
  (`@/`, `@controllers/*`, `@routes/*`, `@validators/*`, `@types/*`, …).
- Responses use a discriminated union on `status: 'success' | 'error'`.
- The `example` resource is the reference pattern — copy it to add new resources
  (see "Adding a new resource" in `README.md`).
- The example store is in-memory; swap it for a real DB provider when needed.

## Commands

- `npm run dev` — watch mode (nodemon + ts-node)
- `npm run build` — `tsc` + `tsc-alias` → `dist/`
- `npm start` — run `dist/server.js`
- `npm run lint` / `lint:fix` — ESLint over `src/`
