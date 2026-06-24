import { faker } from '@faker-js/faker';

import type { Product } from '@/resources/products/products.schema';

export const fakeProduct = (): Product => ({
  id: faker.string.uuid(),
  createdAt: faker.date.recent({ days: 90 }).toISOString(),
  name: faker.commerce.productName(),
  description: faker.commerce.productDescription(),
  price: Number(faker.commerce.price({ min: 5, max: 500 })),
  currency: 'USD',
  category: faker.commerce.department(),
  inStock: faker.datatype.boolean(),
  sku: `SKU-${faker.string.alphanumeric(8).toUpperCase()}`,
  imageUrl: faker.image.url(),
});
