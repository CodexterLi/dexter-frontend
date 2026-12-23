import "server-only";

import { ZodError } from "zod";

import type { ActionErrorCode, ActionResult } from "@/types";

import { createLogger } from "./logger";

export function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function fail(
  error: string,
  code: ActionErrorCode = "internal",
): ActionResult<never> {
  return { ok: false, error, code };
}

const logger = createLogger("action");

/**
 * Turn an error thrown by a service into an ActionResult:
 * - zod validation failure → validation, with the messages of all issues joined into one sentence;
 * - any other error → log it on the server and send back only its message (never send stack traces, SQL or secrets to the client).
 */
export function toFailure(error: unknown): ActionResult<never> {
  if (error instanceof ZodError) {
    return fail(
      error.issues.map((issue) => issue.message).join("; "),
      "validation",
    );
  }
  logger.error("Server Function failed", error);
  return fail(
    error instanceof Error && error.message ? error.message : "Unknown error",
  );
}

/** Shorthand for wrapping a call in try/catch: `return run(() => service.doSomething(params))` */
export async function run<T>(task: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return ok(await task());
  } catch (error) {
    return toFailure(error);
  }
}
