/**
 * API 相关类型定义
 * 包括错误、响应等通用类型
 */

/**
 * 后端实体 ID：UUID 字符串（后端主键为 UUIDv7，如 `0198f2b4-7c1a-7d3e-9a51-3f2b6c8d9e10`）。
 * 一律当作不透明字符串处理：不转成 number、不做数值比较或运算；需要按创建时间排序时用时间字段。
 */
export type ApiId = string;

/**
 * 后端统一的错误响应体（docs/api/contract.yaml 的 ErrorResponse）。
 * 按后端发来的原样读取：请求层不转换失败响应的 key。
 */
export interface ErrorResponse {
  error: ErrorDetail;
}

/** ErrorResponse 里的错误对象，结构按 Google 的 API 错误模型（AIP-193） */
export interface ErrorDetail {
  /** HTTP 状态码，与响应行一致 */
  code: number;
  /** 面向开发者的英文说明；不要拿它做分支或当翻译 key */
  message: string;
  /** 规范状态名（google.rpc.Code），如 NOT_FOUND */
  status: string;
  /** 机器可读的细节；后端总会带一个 ErrorInfo */
  details: ErrorInfo[];
}

/** google.rpc.ErrorInfo：错误的稳定标识 */
export interface ErrorInfo {
  "@type": "type.googleapis.com/google.rpc.ErrorInfo";
  /** 具体原因，UPPER_SNAKE_CASE，如 USER_NOT_FOUND：分支和翻译都按它 */
  reason: string;
  /** reason 所属的系统 */
  domain: string;
}

/**
 * 请求层归一化后的失败
 * @property detail - 错误详情
 * @property status - HTTP 状态码
 * @property message - 错误消息
 * @property reason - 后端给出的错误原因（如 USER_NOT_FOUND），是客户端翻译表的 key；失败不是后端返回的时候没有
 */
export interface ApiError {
  detail?: string;
  status?: number;
  message?: string;
  reason?: string;
}

/**
 * 请求实例配置选项
 */
export interface CreateRequestOptions {
  /** 是否携带凭证 (cookie)，默认 true */
  withCredentials?: boolean;
  /** 是否自动转换命名风格 (camelCase <-> snake_case)，默认 true */
  transformCase?: boolean;
  /** 超时时间 (ms)，默认 20000 */
  timeout?: number;
  /** 401 时是否自动调用 /api/v1/auth/refresh 续期并重放原请求，默认 true */
  refreshOnUnauthorized?: boolean;
}

/**
 * 自定义 API 错误类（用于 Axios）
 * 继承自 Error,符合 Promise.reject 的最佳实践
 */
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

    // 保持正确的原型链
    Object.setPrototypeOf(this, ApiErrorClass.prototype);
  }
}
