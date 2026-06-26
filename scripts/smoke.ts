import { spawn } from 'child_process';
import assert from 'assert/strict';

// End-to-end smoke test: boots the server, exercises every endpoint behavior,
// asserts the responses, then shuts down. Run with `npm run smoke`.

const PORT = 4999;
const BASE = `http://localhost:${PORT}`;

const log = (msg: string): void => {
  // eslint-disable-next-line no-console
  console.log(msg);
};

const sleep = (ms: number): Promise<void> =>
  // eslint-disable-next-line promise/avoid-new
  new Promise((r) => {
    setTimeout(r, ms);
  });

interface Json {
  status: number;
  body: any;
}

const req = async (method: string, path: string, body?: unknown, headers?: Record<string, string>): Promise<Json> => {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();

  return { status: res.status, body: text ? JSON.parse(text) : null };
};

const waitForReady = async (): Promise<void> => {
  for (let i = 0; i < 50; i += 1) {
    try {
      const res = await fetch(`${BASE}/health`);
      if (res.ok) {
        return;
      }
    } catch {
      // not up yet
    }
    await sleep(200);
  }
  throw new Error('server did not become ready');
};

const main = async (): Promise<void> => {
  const child = spawn('node', ['-r', 'tsconfig-paths/register', '-r', 'ts-node/register', 'src/server.ts'], {
    env: { ...process.env, PORT: String(PORT), NODE_ENV: 'development', FAKER_SEED: '42', MOCK_LATENCY_MS: '0' },
    stdio: 'ignore',
  });

  let failed = false;
  try {
    await waitForReady();

    const health = await req('GET', '/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.data.status, 'ok');
    log('PASS  GET /health');

    const list = await req('GET', '/users');
    assert.equal(list.status, 200);
    assert.ok(Array.isArray(list.body.data) && list.body.data.length > 0);
    assert.ok(list.body.meta.total >= list.body.data.length);
    log(`PASS  GET /users (total ${list.body.meta.total})`);

    const firstId = list.body.data[0].id;
    const one = await req('GET', `/users/${firstId}`);
    assert.equal(one.status, 200);
    assert.equal(one.body.data.id, firstId);
    log('PASS  GET /users/:id');

    const missing = await req('GET', '/users/does-not-exist');
    assert.equal(missing.status, 404);
    assert.equal(missing.body.error.code, 'NOT_FOUND');
    log('PASS  GET /users/:id -> 404 envelope');

    const created = await req('POST', '/users', {
      name: 'Smoke Test',
      email: 'smoke@test.dev',
      role: 'member',
      isActive: true,
      avatarUrl: 'https://i.pravatar.cc/150?img=12',
    });
    assert.equal(created.status, 201);
    assert.ok(created.body.data.id);
    assert.equal(created.body.data.name, 'Smoke Test');
    log('PASS  POST /users -> 201');

    const invalid = await req('POST', '/users', { name: '' });
    assert.equal(invalid.status, 400);
    assert.equal(invalid.body.error.code, 'VALIDATION_ERROR');
    assert.ok(Array.isArray(invalid.body.error.details));
    log('PASS  POST /users invalid -> 400 with details');

    const afterCreate = await req('GET', '/users');
    assert.equal(afterCreate.body.meta.total, list.body.meta.total + 1);
    log('PASS  state persists (total incremented)');

    const createdId = created.body.data.id;
    const del = await req('DELETE', `/users/${createdId}`);
    assert.equal(del.status, 204);
    const gone = await req('GET', `/users/${createdId}`);
    assert.equal(gone.status, 404);
    log('PASS  DELETE /users/:id -> 204 then 404');

    const empty = await req('GET', '/users?_empty=true');
    assert.equal(empty.body.data.length, 0);
    log('PASS  ?_empty=true -> empty list');

    const forced = await req('GET', '/users?_status=500');
    assert.equal(forced.status, 500);
    log('PASS  ?_status=500 -> forced error');

    const reset = await req('POST', '/__reset');
    assert.equal(reset.status, 200);
    const afterReset = await req('GET', '/users');
    assert.equal(afterReset.body.meta.total, list.body.meta.total);
    log('PASS  POST /__reset restores seed');

    const spec = await req('GET', '/openapi.json');
    assert.equal(spec.status, 200);
    assert.equal(spec.body.openapi, '3.0.0');
    assert.ok(spec.body.paths['/users']);
    assert.ok(spec.body.paths['/products']);
    assert.ok(spec.body.paths['/example/echo']);
    assert.ok(spec.body.components.schemas.User);
    log(`PASS  GET /openapi.json (${Object.keys(spec.body.paths).length} paths)`);

    const products = await req('GET', '/products?pageSize=5');
    assert.equal(products.body.data.length, 5);
    assert.equal(products.body.meta.pageSize, 5);
    log('PASS  GET /products pagination');

    log('\nALL SMOKE TESTS PASSED');
  } catch (err) {
    failed = true;
    log(`\nSMOKE TEST FAILED: ${(err as Error).message}`);
  } finally {
    child.kill('SIGTERM');
  }

  process.exit(failed ? 1 : 0);
};

void main();
