/**
 * Backend entity ID: a UUID string (backend primary keys are UUIDv7, e.g. `0198f2b4-7c1a-7d3e-9a51-3f2b6c8d9e10`).
 * Always treat it as an opaque string: never convert it to a number or compare or compute on it numerically; to sort by creation time, use a timestamp field.
 */
export type ApiId = string;

/**
 * The backend's uniform error response body (ErrorResponse in docs/api/contract.yaml).
 * Read exactly as the backend sends it: the request layer does not convert the keys of failed responses.
 */
export interface ErrorResponse {
  error: ErrorDetail;
}

/** The error object inside ErrorResponse, shaped after Google's API error model (AIP-193) */
export interface ErrorDetail {
  /** HTTP status code, same as the status line */
  code: number;
  /** English description for developers; do not branch on it or use it as a translation key */
  message: string;
  /** Canonical status name (google.rpc.Code), e.g. NOT_FOUND */
  status: string;
  /** Machine-readable details; the backend always includes one ErrorInfo */
  details: ErrorInfo[];
}

/** google.rpc.ErrorInfo: the stable identifier of an error */
export interface ErrorInfo {
  "@type": "type.googleapis.com/google.rpc.ErrorInfo";
  /** The specific reason, UPPER_SNAKE_CASE, e.g. USER_NOT_FOUND: branch and translate on this */
  reason: string;
  /** The system the reason belongs to */
  domain: string;
}

/**
 * Failure normalized by the request layer.
 * `reason` is the backend's ErrorInfo reason (e.g. USER_NOT_FOUND) and the translation key; absent on non-backend failures.
 */
export interface ApiError {
  detail?: string;
  status?: number;
  message?: string;
  reason?: string;
}

export interface CreateRequestOptions {
  /** Send credentials (cookies). Defaults to true. */
  withCredentials?: boolean;
  /** Convert keys between camelCase and snake_case. Defaults to true. */
  transformCase?: boolean;
  /** Timeout (ms). Defaults to 20000. */
  timeout?: number;
  /** Refresh once via /api/v1/auth/refresh on a 401 and replay the request. Defaults to true. */
  refreshOnUnauthorized?: boolean;
}

export class ApiErrorClass extends Error {
  detail?: string;
  status?: number;
  reason?: string;

  constructor(apiError: ApiError) {
    super(apiError.detail || apiError.message || "API Error");
    this.name = "ApiError";
    this.detail = apiError.detail;
    this.status = apiError.status;
    this.reason = apiError.reason;
    this.message = apiError.message || apiError.detail || "API Error";

    Object.setPrototypeOf(this, ApiErrorClass.prototype);
  }
}
