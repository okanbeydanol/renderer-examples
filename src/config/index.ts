import { config } from 'dotenv';

config({ path: `.env.${process.env.NODE_ENV ?? 'development'}.local` });

export const CREDENTIALS = process.env.CREDENTIALS === 'true';
export const { NODE_ENV, PORT, LOG_FORMAT, ORIGIN, JSON_LIMIT, MOCK_LATENCY_MS, FAKER_SEED } =
  process.env;
