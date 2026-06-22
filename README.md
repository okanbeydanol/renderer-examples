# node-api-skeleton

Minimal Express 5 + TypeScript + Socket.IO API skeleton. Stripped down from a
larger project to a clean starting point for building a backend the frontend
calls. One worked example (`example` resource) shows how every layer wires
together — controller, route, validator, types, and error handling.

## Stack

- **Express 5** — HTTP server
- **Socket.IO 4** — realtime (shares the same HTTP server)
- **express-validator** — request validation
- **winston** + **morgan** — logging
- **helmet / hpp / cors / compression / cookie-parser** — middleware
- **TypeScript** (strict, ES2022, NodeNext) with path aliases

## Getting started

```bash
npm install
cp .env.example .env.development.local   # already created for you
npm run dev                              # nodemon + ts-node, watches src/
```

Server boots on `http://localhost:4000` (set `PORT` in the env file).

### Scripts

| Script              | Does                                            |
| ------------------- | ----------------------------------------------- |
| `npm run dev`       | Watch mode via nodemon + ts-node                |
| `npm run build`     | `tsc` → `dist/` then `tsc-alias` resolves paths |
| `npm start`         | Run the built `dist/server.js`                  |
| `npm run lint(:fix)`| ESLint over `src/`                              |

## Example API

The `example` resource is the template to copy. In-memory store — no database.

| Method | Path             | Body                  | Notes                          |
| ------ | ---------------- | --------------------- | ------------------------------ |
| GET    | `/examples`      | —                     | List all                       |
| GET    | `/examples/:id`  | —                     | 404 (`HttpException`) if absent|
| POST   | `/examples`      | `{ name, value }`     | 400 on validation failure      |

```bash
curl localhost:4000/examples
curl localhost:4000/examples/1
curl -X POST localhost:4000/examples -H 'content-type: application/json' \
  -d '{"name":"foo","value":7}'
curl -X POST localhost:4000/examples -H 'content-type: application/json' \
  -d '{"value":"nope"}'        # -> 400 with validation errors
```

### Socket.IO example

```js
const socket = io('http://localhost:4000');
socket.emit('ping', (res) => console.log(res));        // { status:'success', message:'pong' }
socket.emit('echo', { a: 1 }, (res) => console.log(res)); // echoes payload back
```

## Layout

```
src/
├─ server.ts                       # entry — registers routes, calls app.listen()
├─ app.ts                          # Express + middleware + Socket.IO wiring
├─ socket.ts                       # Socket.IO server + example events
├─ config/index.ts                 # env vars (dotenv)
├─ controllers/example.controller.ts
├─ routes/example.route.ts
├─ validators/example.validator.ts
├─ middlewares/error.middleware.ts  # turns thrown errors into JSON responses
├─ exceptions/HttpException.ts      # `throw new HttpException(404, '...')`
├─ utils/
│  ├─ async-handler.ts             # wraps async handlers → forwards errors to next()
│  ├─ logger.ts                    # winston console logger + morgan stream
│  └─ utils.ts                     # generic assertion helpers
└─ types/
   ├─ IRoute.ts                    # { path, route } contract used by app.ts
   ├─ express.d.ts
   └─ IControllers/ExampleController/IExample.ts
```

### Adding a new resource

1. Add types under `src/types/IControllers/<Name>Controller/`.
2. Create `src/controllers/<name>.controller.ts`.
3. Create `src/validators/<name>.validator.ts` (if it takes input).
4. Create `src/routes/<name>.route.ts` exporting `{ path, route }`.
5. Register it in `src/server.ts`: `App([exampleRoute, <name>Route])`.

Path aliases (`@/`, `@controllers/*`, `@routes/*`, …) are defined in `tsconfig.json`.
