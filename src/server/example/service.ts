import "server-only";

import { query } from "@/server/db";
import type { GreetInput } from "./schema";

/**
 * 业务逻辑层：纯函数 / 数据访问 / 缓存都放这里，不感知 Server Function 或 HTTP。
 * 两个示例：greet 是纯计算，pingDatabase 走 ../db 连接池（演示怎么接库）。
 */

export interface Greeting {
  message: string;
  /** ISO 时间戳 */
  at: string;
}

export async function greet(input: GreetInput): Promise<Greeting> {
  return {
    message: `你好，${input.name}`,
    at: new Date().toISOString(),
  };
}

export interface DatabaseStatus {
  /** 数据库当前时间（ISO） */
  now: string;
  /** PostgreSQL 版本字符串 */
  version: string;
}

/** 连库自检：`SELECT now(), version()`，连接失败会抛错（由 action 收敛成 ActionResult） */
export async function pingDatabase(): Promise<DatabaseStatus> {
  const [row] = await query<{ now: Date; version: string }>(
    "SELECT now() AS now, version() AS version",
  );
  return { now: row.now.toISOString(), version: row.version };
}
