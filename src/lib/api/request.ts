import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";

import { env } from "@/env";

import { toCamelCase, toSnakeCase } from "@/lib/api/case-converter";
import { AUTH_PATHS, ERROR_INFO_TYPE } from "@/lib/api/contract";
import type { ApiError, CreateRequestOptions, ErrorDetail } from "@/types";
import { ApiErrorClass } from "@/types";

declare module "axios" {
  interface AxiosRequestConfig {
    /** Skip the refresh-on-401 flow (refresh/login endpoints and replayed requests). */
    skipAuthRefresh?: boolean;
  }
}

/**
 * Body of a failed response. A backend answers with ErrorResponse
 * ({"error": {"code", "message", "status", "details"}}), but a proxy or a third-party
 * API can answer with anything, so every field is read as optional.
 */
interface BackendErrorBody {
  detail?: string;
  message?: string;
  error?: Partial<ErrorDetail>;
}

// The reason of a backend error: the one its ErrorInfo detail carries.
function reasonOf(error: Partial<ErrorDetail> | undefined): string | undefined {
  const details = Array.isArray(error?.details) ? error.details : [];
  return details.find((detail) => detail?.["@type"] === ERROR_INFO_TYPE)
    ?.reason;
}

// Normalize every failure into ApiErrorClass with a displayable detail.
function toApiError(error: AxiosError<BackendErrorBody>): ApiErrorClass {
  if (error.code === "ECONNABORTED" && error.message.includes("timeout")) {
    return new ApiErrorClass({ detail: "请求超时", status: 0 });
  }

  if (error.response) {
    const data = error.response.data;
    const apiError: ApiError = {
      detail:
        data?.detail || data?.error?.message || error.response.statusText,
      status: error.response.status,
      message: data?.message || data?.error?.message,
      reason: reasonOf(data?.error),
    };
    console.error(apiError.detail);
    return new ApiErrorClass(apiError);
  }

  if (error.request) {
    const apiError: ApiError = {
      detail: "网络错误,请检查您的网络连接",
      status: 0,
    };
    console.error(apiError.detail);
    return new ApiErrorClass(apiError);
  }

  const apiError: ApiError = {
    detail: `请求配置错误: ${error.message}`,
    status: 0,
  };
  console.error(apiError.detail);
  return new ApiErrorClass(apiError);
}

function setupInterceptors(
  instance: AxiosInstance,
  transformCase: boolean,
  refreshOnUnauthorized: boolean,
): void {
  // Concurrent 401s share one refresh call.
  let refreshing: Promise<unknown> | null = null;
  const refreshSession = () => {
    refreshing ??= instance
      .post(AUTH_PATHS.refresh, {}, { skipAuthRefresh: true })
      .finally(() => {
        refreshing = null;
      });
    return refreshing;
  };

  instance.interceptors.request.use(
    (config) => {
      // No CSRF token is sent: the backend rejects cross-origin writes by request origin
      // (Sec-Fetch-Site / Origin). When the app is served from another origin than the API,
      // that origin must be listed in the backend's cors.allowed_origins or writes get a 403.
      // Backend speaks snake_case; app code stays camelCase.
      if (transformCase) {
        if (config.data && typeof config.data === "object") {
          config.data = toSnakeCase(config.data);
        }
        if (config.params && typeof config.params === "object") {
          config.params = toSnakeCase(config.params);
        }
      }
      return config;
    },
    (error) => Promise.reject(error),
  );

  instance.interceptors.response.use(
    (response) =>
      transformCase ? toCamelCase(response.data) : response.data,
    async (error: AxiosError<BackendErrorBody>) => {
      const config = error.config as InternalAxiosRequestConfig | undefined;
      // Access token expired: refresh once via the refresh_token cookie, then
      // replay the original request. A failed refresh surfaces the original 401.
      if (
        refreshOnUnauthorized &&
        error.response?.status === 401 &&
        config &&
        !config.skipAuthRefresh
      ) {
        try {
          await refreshSession();
        } catch {
          return Promise.reject(toApiError(error));
        }
        return instance.request({ ...config, skipAuthRefresh: true });
      }
      return Promise.reject(toApiError(error));
    },
  );
}

/**
 * Request-instance factory.
 *
 * @example
 * // Same-origin backend (default instance below)
 * request.get("/api/v1/auth/me");
 *
 * // Third-party API: no cookies, keep original casing
 * const binanceApi = createRequest("https://api.binance.com", {
 *   withCredentials: false,
 *   transformCase: false,
 *   refreshOnUnauthorized: false,
 * });
 */
export function createRequest(
  baseURL: string,
  options: CreateRequestOptions = {},
) {
  const {
    withCredentials = true,
    transformCase = true,
    timeout = 20000,
    refreshOnUnauthorized = true,
  } = options;
  const instance: AxiosInstance = axios.create({
    baseURL,
    timeout,
    headers: {
      "Content-Type": "application/json",
    },
    withCredentials,
  });

  setupInterceptors(instance, transformCase, refreshOnUnauthorized);

  // 响应拦截器已把 AxiosResponse 展开成 data，axios 1.19 起类型不再默认允许这种窄化，需显式断言
  const unwrap = <T>(promise: Promise<unknown>) => promise as Promise<T>;

  return {
    get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> {
      return unwrap<T>(instance.get(url, config));
    },

    post<T = unknown, D = unknown>(
      url: string,
      data?: D,
      config?: AxiosRequestConfig,
    ): Promise<T> {
      return unwrap<T>(instance.post(url, data, config));
    },

    put<T = unknown, D = unknown>(
      url: string,
      data?: D,
      config?: AxiosRequestConfig,
    ): Promise<T> {
      return unwrap<T>(instance.put(url, data, config));
    },

    patch<T = unknown, D = unknown>(
      url: string,
      data?: D,
      config?: AxiosRequestConfig,
    ): Promise<T> {
      return unwrap<T>(instance.patch(url, data, config));
    },

    delete<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> {
      return unwrap<T>(instance.delete(url, config));
    },
  };
}

/**
 * Default instance. Same-origin: Next rewrites proxy /api/* to the AI backend
 * (services/ai, see next.config.ts), so no cross-origin base URL is needed.
 */
export const request = createRequest(env.NEXT_PUBLIC_API_BASE_URL);

/**
 * 例子:
 */
// import { createRequest, request } from "@/lib/api/request";

// // 1. 内部后端服务 (使用默认 request)
// request.get("/user/api/v1/auth/me");

// // 2. 第三方 API - Binance (不需要 cookie，不转换命名风格)
// const binanceApi = createRequest("https://api.binance.com", {
//   withCredentials: false,
//   transformCase: false,
//   refreshOnUnauthorized: false,
// });
// binanceApi.get("/api/v3/ticker/price");

// // 3. 第三方 API - CoinGecko (不需要 cookie，保持原始响应格式)
// const coingeckoApi = createRequest("https://api.coingecko.com", {
//   withCredentials: false,
//   transformCase: false,
//   refreshOnUnauthorized: false,
//   timeout: 30000,
// });
// coingeckoApi.get("/api/v3/coins/bitcoin");

