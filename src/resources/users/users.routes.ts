import { createCrudResource } from '@/core/crud-factory';
import { type User, user } from '@/resources/users/users.schema';
import { fakeUser } from '@/resources/users/users.fake';
import type { IRoute } from '@/types/IRoute';

export const usersResource = createCrudResource<User>({
  name: 'users',
  component: 'User',
  entity: user,
  fake: fakeUser,
  seed: 25,
  tag: 'Users',
});

export const usersRoute: IRoute = { path: '/', route: usersResource.router };
