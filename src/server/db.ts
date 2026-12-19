import "server-only";

import { Pool } from "pg";

import { serverEnv } from "@/server/env";

/**
 * PostgreSQL 连接池单例。
 * dev 热重载会反复执行模块，所以挂在 globalThis 上复用；连接串只从 serverEnv 读。
 */
const globalForPg = globalThis as unknown as { pgPool?: Pool };

export function getPool(): Pool {
  if (!globalForPg.pgPool) {
    globalForPg.pgPool = new Pool({
      connectionString: serverEnv.DATABASE_URL,
      max: 4,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
  }
  return globalForPg.pgPool;
}

/** 只读查询的便捷封装：参数化 SQL，返回行数组 */
export async function query<Row extends Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<Row[]> {
  const result = await getPool().query<Row>(text, params);
  return result.rows;
}
