// Example of augmenting Express's Request type so custom fields are typed.
// Attach values to `req` in middleware, then declare them here. Remove if unused.
declare global {
  namespace Express {
    // eslint-disable-next-line @typescript-eslint/naming-convention -- merges into Express.Request
    interface Request {
      requestId?: string;
    }
  }
}

export {};
