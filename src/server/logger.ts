import "server-only";

import { serverEnv } from "@/server/env";

/**
 * Unified server logging: call `createLogger(scope)`, then use info / warn / error / debug.
 * A production standalone build has no request logs, so all business logging goes through here, with a uniform timestamp, level and module name;
 * `LOG_LEVEL` (debug/info/warn/error, default info) sets the threshold.
 * When scale calls for JSON logs or sampling, switch to pino and keep the interface this file exports unchanged.
 */

type Level = "debug" | "info" | "warn" | "error";

const LEVELS: Record<Level, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};
// The level is read from serverEnv (config values all live in src/server/env.ts); invalid values fall back to info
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
