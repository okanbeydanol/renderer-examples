import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';

// Shared registry. Every resource registers its schema components and route
// Definitions here at import time; document.ts reads it to emit the spec.
export const registry = new OpenAPIRegistry();
