import { z } from '@/openapi/zod';

// Every entity automatically gets a server-generated `id` and `createdAt`.
// A resource only declares its own fields.
const ID_FIELD = z.string().openapi({ example: '7c9e6679-7425-40de-944b-e07fc1f90ae7' });
const CREATED_AT_FIELD = z.string().openapi({ example: '2026-06-24T10:00:00.000Z' });

export interface IEntityDefinition<Shape extends z.ZodRawShape> {
  // Full response shape (your fields + id + createdAt).
  schema: z.ZodObject<{ id: z.ZodString; createdAt: z.ZodString } & Shape>;
  // Input shape for POST/PUT (just your fields).
  input: z.ZodObject<Shape>;
}

/**
 * Declares an entity once and derives both the full response schema (with id +
 * createdAt) and the create/update input schema. Used as the single source of
 * truth for TS types (z.infer), request validation, and the OpenAPI components.
 * @param {Shape} shape - The resource's own fields as a Zod raw shape.
 * @returns {IEntityDefinition<Shape>} The full schema and the input schema.
 */
export const defineEntity = <Shape extends z.ZodRawShape>(
  shape: Shape,
): IEntityDefinition<Shape> => {
  const input = z.object(shape);
  const schema = z.object({ id: ID_FIELD, createdAt: CREATED_AT_FIELD, ...shape });

  return { schema, input };
};
