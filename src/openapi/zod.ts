import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';

// Patch Zod with the `.openapi()` metadata method. This MUST run before any
// Schema calls `.openapi(...)`, so every schema file imports `z` from HERE,
// Not from 'zod' directly. Importing this module guarantees the patch is applied.
extendZodWithOpenApi(z);

export { z };
