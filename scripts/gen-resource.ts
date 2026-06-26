import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { resolve } from 'path';

// Scaffolds a new CRUD resource: schema + fake + routes.
// Usage: npm run gen:resource Order   (singular, PascalCase)

const log = (msg: string): void => {
  // eslint-disable-next-line no-console
  console.log(msg);
};

const component = process.argv[2];
if (!component || !/^[A-Z][A-Za-z0-9]*$/.test(component)) {
  log('Usage: npm run gen:resource <Name>   e.g. npm run gen:resource Order');
  log('  <Name> must be singular PascalCase (Order, OrderItem, BlogPost).');
  process.exit(1);
}

const singular = component.charAt(0).toLowerCase() + component.slice(1); // order
const plural = `${singular}s`; // orders
const tag = `${component}s`; // Orders
const dir = resolve(process.cwd(), 'src', 'resources', plural);

if (existsSync(dir)) {
  log(`Resource already exists: src/resources/${plural}/ — aborting.`);
  process.exit(1);
}

const schema = `import { z } from '@/openapi/zod';
import { defineEntity } from '@/core/resource';

// One schema = TS type + request validation + dummy-data target + OpenAPI.
export const ${singular} = defineEntity({
  name: z.string().min(1).openapi({ example: 'Example name' }),
  // TODO: add your fields here, e.g.
  // status: z.enum(['open', 'closed']).openapi({ example: 'open' }),
  // amount: z.number().openapi({ example: 42 }),
});

export type ${component} = z.infer<typeof ${singular}.schema>;
`;

const fake = `import { faker } from '@faker-js/faker';
import type { ${component} } from '@/resources/${plural}/${plural}.schema';

export const fake${component} = (): ${component} => ({
  id: faker.string.uuid(),
  createdAt: faker.date.recent({ days: 30 }).toISOString(),
  name: faker.lorem.words({ min: 1, max: 3 }),
  // TODO: generate one realistic value per schema field, e.g.
  // status: faker.helpers.arrayElement(['open', 'closed']),
  // amount: faker.number.float({ min: 1, max: 100, fractionDigits: 2 }),
});
`;

const routes = `import { createCrudResource } from '@/core/crud-factory';
import { ${singular}, type ${component} } from '@/resources/${plural}/${plural}.schema';
import { fake${component} } from '@/resources/${plural}/${plural}.fake';
import type { IRoute } from '@/types/IRoute';

export const ${plural}Resource = createCrudResource<${component}>({
  name: '${plural}',
  component: '${component}',
  entity: ${singular},
  fake: fake${component},
  seed: 20,
  tag: '${tag}',
});

export const ${plural}Route: IRoute = { path: '/', route: ${plural}Resource.router };
`;

mkdirSync(dir, { recursive: true });
writeFileSync(resolve(dir, `${plural}.schema.ts`), schema);
writeFileSync(resolve(dir, `${plural}.fake.ts`), fake);
writeFileSync(resolve(dir, `${plural}.routes.ts`), routes);

log(`Created src/resources/${plural}/ (schema, fake, routes).`);
log('');
log('Final step — register it in src/server.ts:');
log(`  import { ${plural}Route } from '@/resources/${plural}/${plural}.routes';`);
log(`  const app = App([usersRoute, productsRoute, exampleRoute, ${plural}Route]);`);
