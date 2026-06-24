import { z } from '@/openapi/zod';
import { defineEntity } from '@/core/resource';

export const product = defineEntity({
  name: z.string().min(1).openapi({ example: 'Wireless Headphones' }),
  description: z.string().openapi({ example: 'Over-ear, noise-cancelling.' }),
  price: z.number().openapi({ example: 99.99 }),
  currency: z.string().openapi({ example: 'USD' }),
  category: z.string().openapi({ example: 'Electronics' }),
  inStock: z.boolean().openapi({ example: true }),
  sku: z.string().openapi({ example: 'SKU-3F8A12C7' }),
  imageUrl: z.url().openapi({ example: 'https://picsum.photos/seed/p1/400' }),
});

export type Product = z.infer<typeof product.schema>;
