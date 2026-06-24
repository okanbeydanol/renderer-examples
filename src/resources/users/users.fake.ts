import { faker } from '@faker-js/faker';

import type { User } from '@/resources/users/users.schema';

// Produces one realistic fake user. Used for seeding; the store assigns ids on
// Create, but seed rows carry their own faker-generated id + createdAt.
export const fakeUser = (): User => ({
  id: faker.string.uuid(),
  createdAt: faker.date.recent({ days: 60 }).toISOString(),
  name: faker.person.fullName(),
  email: faker.internet.email(),
  role: faker.helpers.arrayElement(['admin', 'member'] as const),
  isActive: faker.datatype.boolean(),
  avatarUrl: faker.image.avatar(),
});
