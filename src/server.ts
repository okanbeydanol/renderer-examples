import { usersRoute } from '@/resources/users/users.routes';
import { productsRoute } from '@/resources/products/products.routes';
import { exampleRoute } from '@/resources/example/example.routes';
import { App } from '@/app';

// Register every resource here. Importing a resource module also registers its
// OpenAPI definitions, so the spec at /openapi.json stays complete.
const app = App([usersRoute, productsRoute, exampleRoute]);

void app.listen();
