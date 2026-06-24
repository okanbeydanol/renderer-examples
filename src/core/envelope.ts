import { z } from '@/openapi/zod';
import { registry } from '@/openapi/registry';

// --- Response contract (single source of truth) ----------------------------
// Success single : { data: {...} }
// Success list   : { data: [...], meta: { page, pageSize, total, totalPages } }
// Error          : { error: { code, message, details? } }  + matching HTTP code
// Whatever shape lives here is what the exported OpenAPI spec promises, so the
// Real backend should mirror it.

export const metaSchema = registry.register(
  'PageMeta',
  z.object({
    page: z.number().openapi({ example: 1 }),
    pageSize: z.number().openapi({ example: 20 }),
    total: z.number().openapi({ example: 137 }),
    totalPages: z.number().openapi({ example: 7 }),
  }),
);

export const errorSchema = registry.register(
  'Error',
  z.object({
    error: z.object({
      code: z.string().openapi({ example: 'NOT_FOUND' }),
      message: z.string().openapi({ example: "Resource '42' not found" }),
      details: z.array(z.object({ path: z.string(), message: z.string() })).optional(),
    }),
  }),
);

// Wrap a registered entity schema in the success envelopes (for OpenAPI responses).
export const dataEnvelope = (schema: z.ZodTypeAny): z.ZodTypeAny => z.object({ data: schema });
export const listEnvelope = (schema: z.ZodTypeAny): z.ZodTypeAny =>
  z.object({ data: z.array(schema), meta: metaSchema });

// --- Runtime helpers (what controllers actually return) --------------------

export interface IMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export const ok = <T>(data: T): { data: T } => ({ data });

export const okList = <T>(data: T[], meta: IMeta): { data: T[]; meta: IMeta } => ({ data, meta });

export const fail = (
  code: string,
  message: string,
  details?: unknown,
): { error: { code: string; message: string; details?: unknown } } => ({
  // eslint-disable-next-line no-undefined
  error: { code, message, ...(details === undefined ? {} : { details }) },
});
