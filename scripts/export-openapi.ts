import { writeFileSync } from 'fs';
import { resolve } from 'path';

// Importing the resource modules registers their OpenAPI definitions.
import '@/resources/users/users.routes';
import '@/resources/products/products.routes';
import '@/resources/example/example.routes';
import { buildOpenApiDocument } from '@/openapi/document';

const document = buildOpenApiDocument();
const outPath = resolve(process.cwd(), 'openapi.json');
writeFileSync(outPath, JSON.stringify(document, null, 2));
// eslint-disable-next-line no-console
console.log(`Wrote ${outPath} (${Object.keys(document.paths ?? {}).length} paths)`);
