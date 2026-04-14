import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import { getServerEnv } from '@/lib/server/env';
import * as schema from '@/lib/server/db/schema/app-schema';

const globalForDatabase = globalThis as typeof globalThis & {
  __postgresClient?: ReturnType<typeof postgres>;
  __drizzleDb?: ReturnType<typeof drizzle<typeof schema>>;
};

function getClient() {
  if (globalForDatabase.__postgresClient) {
    return globalForDatabase.__postgresClient;
  }

  const env = getServerEnv();
  const client = postgres(env.DATABASE_URL, {
    max: 1,
    prepare: false,
  });

  if (process.env.NODE_ENV !== 'production') {
    globalForDatabase.__postgresClient = client;
  }

  return client;
}

export function getDb() {
  if (globalForDatabase.__drizzleDb) {
    return globalForDatabase.__drizzleDb;
  }

  const db = drizzle(getClient(), { schema });

  if (process.env.NODE_ENV !== 'production') {
    globalForDatabase.__drizzleDb = db;
  }

  return db;
}

export { schema };
