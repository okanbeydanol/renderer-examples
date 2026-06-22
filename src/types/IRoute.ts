import type { Router } from 'express';

/**
 * Route interface that associates a route path with an Express router.
 */
export interface IRoute {
  path: string;
  route: Router;
}
