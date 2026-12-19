import "server-only";

import { serverEnv } from "@/server/env";

/**
 * 服务端统一日志：`createLogger(scope)` 后用 info / warn / error / debug。
 * 生产 standalone 没有请求日志，业务日志都从这里走——统一时间戳、级别与模块名，
 * `LOG_LEVEL`（debug/info/warn/error，默认 info）控制阈值。
 * 规模上来需要 JSON 日志/采样时，换 pino 并保持本文件导出的接口不变。
 */

type Level = "debug" | "info" | "warn" | "error";

const LEVELS: Record<Level, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};
// 级别从 serverEnv 读（配置值统一在 src/server/env.ts）；非法值回落到 info
const threshold = LEVELS[serverEnv.LOG_LEVEL as Level] ?? LEVELS.info;

function write(level: Level, scope: string, message: string, extra?: unknown) {
  if (LEVELS[level] < threshold) return;
  const line = `[${new Date().toISOString()}] ${level.toUpperCase().padEnd(5)} [${scope}] ${message}`;
  const out =
    level === "error"
      ? console.error
      : level === "warn"
        ? console.warn
        : console.log;
  if (extra === undefined) out(line);
  else out(line, extra);
}

export interface Logger {
  debug(message: string, extra?: unknown): void;
  info(message: string, extra?: unknown): void;
  warn(message: string, extra?: unknown): void;
  error(message: string, extra?: unknown): void;
}

export function createLogger(scope: string): Logger {
  return {
    debug: (message, extra) => write("debug", scope, message, extra),
    info: (message, extra) => write("info", scope, message, extra),
    warn: (message, extra) => write("warn", scope, message, extra),
    error: (message, extra) => write("error", scope, message, extra),
  };
}
