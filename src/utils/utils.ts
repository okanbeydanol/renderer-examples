type Assert = <T>(val: T | null | undefined, msg?: string) => asserts val is NonNullable<T>;

export const assertNonNull: Assert = <T>(val: T | null | undefined, msg?: string): boolean => {
  // eslint-disable-next-line no-undefined
  if (val === undefined || val === null) {
    // eslint-disable-next-line no-undefined
    const message = msg ?? `val is ${val === undefined ? 'undefined' : 'null'}`;
    throw new Error(message);
  }

  return true;
};

export const assertIsString = (val: unknown, msg?: string): val is string => {
  if (typeof val !== 'string') {
    const message = msg ?? `val is not a string`;
    throw new Error(message);
  }

  return true;
};

export const assertIsNumber = (val: unknown, msg?: string): val is number => {
  if (typeof val !== 'number') {
    const message = msg ?? `val is not a number`;
    throw new Error(message);
  }

  return true;
};

export const assertIsBoolean = (val: unknown, msg?: string): val is boolean => {
  if (typeof val !== 'boolean') {
    const message = msg ?? `val is not a boolean`;
    throw new Error(message);
  }

  return true;
};

export const assertIsArray = <T>(val: unknown, msg?: string): val is T[] => {
  if (!Array.isArray(val)) {
    const message = msg ?? `val is not an array`;
    throw new Error(message);
  }

  return true;
};

export const assertIsObject = (val: unknown, msg?: string): val is object => {
  if (typeof val !== 'object' || val === null || Array.isArray(val)) {
    const message = msg ?? `val is not an object`;
    throw new Error(message);
  }

  return true;
};
