/**
 * Browser-visible config: NEXT_PUBLIC_ prefix, bundled into the client.
 * Server-only variables go in src/server/env.ts (serverEnv, guarded by server-only).
 */
export const env = {
  /** Base URL of the standalone backend: the HTTP request prefix (axios baseURL); empty = same-origin */
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "",
};
