/**
 * Values this client shares with the standalone backend. They are fixed by the contract
 * every backend scaffold follows (docs/api/contract.yaml), and contract.test.mjs compares
 * each of them with that file: change one only together with the contract. Endpoints a
 * single backend defines on its own stay in their service file, built on API_PREFIX.
 *
 * Keep this file free of imports and of syntax Node cannot strip (enums, namespaces):
 * the test loads it directly with `node --test`.
 */

/** Prefix of every business endpoint. */
export const API_PREFIX = "/api/v1";

/** Type of the detail that carries an error's reason (google.rpc.ErrorInfo). */
export const ERROR_INFO_TYPE = "type.googleapis.com/google.rpc.ErrorInfo";

/**
 * Reasons every backend answers with (`error.details[].reason`). Branch and key
 * translations on these, never on the message. A backend may send reasons of its own
 * on top; add the ones a feature handles next to that feature.
 */
export const ERROR_REASONS = {
  invalidRequest: "INVALID_REQUEST",
  unauthenticated: "UNAUTHENTICATED",
  permissionDenied: "PERMISSION_DENIED",
  notFound: "NOT_FOUND",
  alreadyExists: "ALREADY_EXISTS",
  rateLimitExceeded: "RATE_LIMIT_EXCEEDED",
  internalError: "INTERNAL_ERROR",
} as const;

/** Auth endpoints this client calls. */
export const AUTH_PATHS = {
  /** Trades the refresh_token cookie for a new access token. */
  refresh: `${API_PREFIX}/auth/refresh`,
  /** The signed-in user. */
  me: `${API_PREFIX}/auth/me`,
  /** Clears the auth cookies. */
  logout: `${API_PREFIX}/auth/logout`,
} as const;
