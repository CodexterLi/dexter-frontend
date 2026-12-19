/**
 * The uniform return value of a Server Function (shared by client and server).
 *
 * In production, Next redacts errors thrown by a Server Function (the client only sees a generic message),
 * so errors meant to be shown must be returned as data, not thrown.
 */
export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; code?: ActionErrorCode };

export type ActionErrorCode = "validation" | "unauthorized" | "not_found" | "internal";
