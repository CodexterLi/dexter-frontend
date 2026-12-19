"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/action-result";
import { greetAction, pingDatabaseAction } from "@/server/example/actions";

/**
 * Template: how the client consumes a Server Function (just delete it).
 * - Import only `@/server/<domain>/actions`; Next replaces it with an RPC stub, so service / db never reach the client bundle;
 * - `unwrap` turns an ActionResult failure into a throw, handing it to React Query's error state.
 */
export function useGreet() {
  return useMutation({
    mutationFn: async (name: string) => unwrap(await greetAction({ name })),
  });
}

/** A query example: database self-check, no retry on failure (if it can't connect, it can't connect) */
export function useDatabaseStatus() {
  return useQuery({
    queryKey: ["example", "database-status"],
    queryFn: async () => unwrap(await pingDatabaseAction()),
    retry: false,
  });
}
