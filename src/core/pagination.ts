import { z } from '@/openapi/zod';
import type { IMeta } from '@/core/envelope';

// Query params the list endpoint understands, beyond per-field filters.
const RESERVED = new Set(['page', 'pageSize', 'sort', '_delay', '_status', '_empty']);

// Documented in the OpenAPI spec for every list endpoint. Per-field filters
// (e.g. ?role=admin) are also supported but can't be enumerated generically.
export const listQuerySchema = z.object({
  page: z.string().optional().openapi({ example: '1' }),
  pageSize: z.string().optional().openapi({ example: '20' }),
  sort: z.string().optional().openapi({ example: 'createdAt:desc' }),
});

type AnyRecord = Record<string, unknown>;

/**
 * Filters (substring, case-insensitive, per unknown query key), sorts
 * (`field:asc|desc`), and paginates an array. Returns the page plus meta.
 * @param {T[]} items - The full collection to page over.
 * @param {AnyRecord} query - The Express request query object.
 * @returns {{ data: T[]; meta: Meta }} The page slice and pagination meta.
 */
export const paginate = <T extends AnyRecord>(
  items: T[],
  query: AnyRecord,
): { data: T[]; meta: IMeta } => {
  let result = [...items];

  // Per-field substring filters: ?name=ada&role=admin
  for (const [key, value] of Object.entries(query)) {
    if (!RESERVED.has(key) && value !== null && typeof value !== 'undefined') {
      const needle = String(value).toLowerCase();
      result = result.filter((item) =>
        String(item[key] ?? '')
          .toLowerCase()
          .includes(needle),
      );
    }
  }

  // Sorting: ?sort=field:desc
  if (typeof query.sort === 'string' && query.sort.length > 0) {
    const [field, dir] = query.sort.split(':');
    const descending = dir === 'desc';
    result.sort((a, b) => {
      const av = a[field];
      const bv = b[field];
      const aNil = av === null || typeof av === 'undefined';
      const bNil = bv === null || typeof bv === 'undefined';
      if (aNil && bNil) {
        return 0;
      }
      // Missing values sort to the end regardless of direction.
      if (aNil) {
        return 1;
      }
      if (bNil) {
        return -1;
      }
      const order = (av as string | number) < (bv as string | number) ? -1 : 1;

      return descending ? -order : order;
    });
  }

  const page = Math.max(1, parseInt(String(query.page), 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(String(query.pageSize), 10) || 20));
  const total = result.length;
  const totalPages = Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize;

  return {
    data: result.slice(start, start + pageSize),
    meta: { page, pageSize, total, totalPages },
  };
};
