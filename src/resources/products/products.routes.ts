import { createCrudResource } from '@/core/crud-factory';
import { type Product, product } from '@/resources/products/products.schema';
import { fakeProduct } from '@/resources/products/products.fake';
import type { IRoute } from '@/types/IRoute';

export const productsResource = createCrudResource<Product>({
  name: 'products',
  component: 'Product',
  entity: product,
  fake: fakeProduct,
  seed: 40,
  tag: 'Products',
});

export const productsRoute: IRoute = { path: '/', route: productsResource.router };
