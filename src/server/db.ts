import "server-only";

import { Pool } from "pg";

import { serverEnv } from "@/server/env";

/**
 * PostgreSQL connection pool singleton.
 * Dev hot reload re-runs modules, so the pool hangs off globalThis to be reused; the connection string is read only from serverEnv.
 */
const globalForPg = globalThis as unknown as { pgPool?: Pool };

export function getPool(): Pool {
  if (!globalForPg.pgPool) {
    globalForPg.pgPool = new Pool({
      connectionString: serverEnv.DATABASE_URL,
      max: 4,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
  }
  return globalForPg.pgPool;
}

/** Convenience wrapper for read-only queries: parameterized SQL, returns an array of rows */
export async function query<Row extends Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<Row[]> {
  const result = await getPool().query<Row>(text, params);
  return result.rows;
}
