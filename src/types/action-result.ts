/**
 * Server Function 的统一返回值（客户端与服务端共用）。
 *
 * 生产环境下 Server Function 抛出的异常会被 Next 脱敏（客户端只能看到一段通用提示），
 * 所以可展示的错误必须以数据形式返回，而不是 throw。
 */
export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; code?: ActionErrorCode };

export type ActionErrorCode = "validation" | "unauthorized" | "not_found" | "internal";
