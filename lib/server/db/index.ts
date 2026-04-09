import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import { serverEnv } from '@/lib/server/env';
import * as schema from '@/lib/server/db/schema/app-schema';

const globalForDatabase = globalThis as typeof globalThis & {
  __postgresClient?: ReturnType<typeof postgres>;
};

const client =
  globalForDatabase.__postgresClient ??
  postgres(serverEnv.DATABASE_URL, {
    max: 1,
    prepare: false,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForDatabase.__postgresClient = client;
}

export const db = drizzle(client, { schema });
export { schema };
