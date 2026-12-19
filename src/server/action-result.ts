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

/**
 * 把 service 抛出的异常收敛成 ActionResult：
 * - zod 校验失败 → validation，把所有 issue 的 message 拼成一句；
 * - 其它异常 → 记服务端日志，只把 message 带回（不要把堆栈、SQL、密钥带给客户端）。
 */
const logger = createLogger("action");

export function toFailure(error: unknown): ActionResult<never> {
  if (error instanceof ZodError) {
    return fail(
      error.issues.map((issue) => issue.message).join("；"),
      "validation",
    );
  }
  logger.error("Server Function 执行失败", error);
  return fail(
    error instanceof Error && error.message ? error.message : "未知错误",
  );
}

/** 包一层 try/catch 的便捷写法：`return run(() => service.doSomething(params))` */
export async function run<T>(task: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return ok(await task());
  } catch (error) {
    return toFailure(error);
  }
}
