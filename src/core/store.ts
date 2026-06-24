import { faker } from '@faker-js/faker';

export interface IIdentifiable {
  id: string;
}

// Module-level registry of every collection, so the framework can seed and
// Reset them all at once (boot seeding + the POST /__reset endpoint).
export const collections: Array<Collection<IIdentifiable>> = [];

/**
 * A tiny in-memory table. CRUD mutates the Map so flows work end-to-end
 * (create then list shows it). Everything resets to fresh faker data on
 * restart or via resetAllCollections().
 */
export class Collection<T extends IIdentifiable> {
  private readonly items = new Map<string, T>();

  constructor(
    readonly name: string,
    private readonly factory: () => T,
    private readonly seedCount = 20,
  ) {
    collections.push(this);
  }

  seed(): void {
    this.items.clear();
    for (let i = 0; i < this.seedCount; i += 1) {
      const item = this.factory();
      this.items.set(item.id, item);
    }
  }

  list(): T[] {
    return [...this.items.values()];
  }

  get(id: string): T | undefined {
    return this.items.get(id);
  }

  create(input: Omit<T, 'id' | 'createdAt'>): T {
    const item = {
      ...(input as object),
      id: faker.string.uuid(),
      createdAt: new Date().toISOString(),
    } as unknown as T;
    this.items.set(item.id, item);

    return item;
  }

  update(id: string, patch: Omit<T, 'id' | 'createdAt'>): T | undefined {
    const current = this.items.get(id);
    if (!current) {
      // eslint-disable-next-line no-undefined
      return undefined;
    }
    const next = { ...(current as object), ...(patch as object), id } as unknown as T;
    this.items.set(id, next);

    return next;
  }

  remove(id: string): boolean {
    return this.items.delete(id);
  }

  count(): number {
    return this.items.size;
  }
}

export const seedAllCollections = (): void => {
  collections.forEach((c) => {
    c.seed();
  });
};

export const resetAllCollections = (): void => {
  collections.forEach((c) => {
    c.seed();
  });
};
