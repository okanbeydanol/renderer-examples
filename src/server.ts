import { exampleRoute } from '@routes/example.route';
import { App } from '@/app';

// Register every route module here. Each one is an `IRoute` ({ path, route }).
const app = App([exampleRoute]);

void app.listen();
