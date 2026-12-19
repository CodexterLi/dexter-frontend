import "server-only";

import { query } from "@/server/db";
import type { GreetInput } from "./schema";

/**
 * Business logic layer: pure functions, data access and caching all go here; it knows nothing of Server Functions or HTTP.
 * Two examples: greet is pure computation, pingDatabase goes through the ../db pool (shows how to use the database).
 */

export interface Greeting {
  message: string;
  /** ISO timestamp */
  at: string;
}

export async function greet(input: GreetInput): Promise<Greeting> {
  return {
    message: `Hello, ${input.name}`,
    at: new Date().toISOString(),
  };
}

export interface DatabaseStatus {
  /** Current database time (ISO) */
  now: string;
  /** PostgreSQL version string */
  version: string;
}

/** Database self-check: `SELECT now(), version()`; throws if the connection fails (the action turns that into an ActionResult) */
export async function pingDatabase(): Promise<DatabaseStatus> {
  const [row] = await query<{ now: Date; version: string }>(
    "SELECT now() AS now, version() AS version",
  );
  return { now: row.now.toISOString(), version: row.version };
}
