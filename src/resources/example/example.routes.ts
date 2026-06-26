import { Router } from 'express';
import { z } from '@/openapi/zod';
import { registry } from '@/openapi/registry';
import { resourceIndex } from '@/core/registry-index';
import { errorSchema, ok } from '@/core/envelope';
import { validateBody } from '@/core/validate';
import type { IRoute } from '@/types/IRoute';

// REFERENCE: a hand-written (non-CRUD) resource. Use this pattern when an
// Endpoint needs custom logic the CRUD factory doesn't cover. You register the
// OpenAPI path yourself and write the Express handler yourself.

const router = Router();

// --- GET /example/time : a computed response -------------------------------
const timeSchema = z.object({ now: z.string(), epoch: z.number() }).openapi('ExampleTime');

registry.registerPath({
  method: 'get',
  path: '/example/time',
  tags: ['Example'],
  summary: 'Current server time (custom handler demo)',
  responses: {
    200: {
      description: 'OK',
      content: { 'application/json': { schema: z.object({ data: timeSchema }) } },
    },
  },
});
router.get('/example/time', (_req, res) => {
  res.json(ok({ now: new Date().toISOString(), epoch: Date.now() }));
});

// --- POST /example/echo : validate + echo the body -------------------------
const echoBody = z.object({ message: z.string().min(1) }).openapi('ExampleEcho');

registry.registerPath({
  method: 'post',
  path: '/example/echo',
  tags: ['Example'],
  summary: 'Echo the posted body back',
  request: { body: { required: true, content: { 'application/json': { schema: echoBody } } } },
  responses: {
    200: {
      description: 'Echoed',
      content: { 'application/json': { schema: z.object({ data: echoBody }) } },
    },
    400: {
      description: 'Validation error',
      content: { 'application/json': { schema: errorSchema } },
    },
  },
});
// Reuse the same Zod validation middleware the CRUD factory uses.
// Custom routes then get consistent 400s and a smaller handler.
router.post('/example/echo', validateBody(echoBody), (req, res) => {
  res.json(ok(req.body));
});

resourceIndex.push({ kind: 'custom', name: 'example', path: '/example' });

export const exampleRoute: IRoute = { path: '/', route: router };
