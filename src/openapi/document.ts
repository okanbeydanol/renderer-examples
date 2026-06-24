import { OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';

import { registry } from '@/openapi/registry';

// Builds the OpenAPI 3.0 document from everything registered so far. Call this
// AFTER all resource modules have been imported (i.e. at server start), so the
// Registry is fully populated. The result is served at /openapi.json and /docs,
// And is the contract you hand to whoever builds the real backend.
export const buildOpenApiDocument = (): ReturnType<OpenApiGeneratorV3['generateDocument']> => {
  const generator = new OpenApiGeneratorV3(registry.definitions);

  return generator.generateDocument({
    openapi: '3.0.0',
    info: {
      title: 'Mock API',
      version: '1.0.0',
      description:
        'Mock API for Flutter frontend development. Responses are dummy data. ' +
        'This spec is the contract — hand it to the real backend team to build against.',
    },
    servers: [{ url: '/' }],
  });
};
