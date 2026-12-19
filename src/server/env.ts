import "server-only";

/**
 * Server-only config: no NEXT_PUBLIC_ prefix, the values exist only in the server process.
 * server-only makes the build fail outright when client code imports this, instead of silently getting empty strings.
 * Add new variables to .env.example as well; browser-visible NEXT_PUBLIC_* live in src/env.ts.
 */
export const serverEnv = {
  DATABASE_URL: process.env.DATABASE_URL ?? "",
  LOG_LEVEL: process.env.LOG_LEVEL ?? "info",
};
