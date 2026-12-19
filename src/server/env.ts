import "server-only";

/**
 * 仅服务端的配置：没有 NEXT_PUBLIC_ 前缀，值只存在于服务器进程。
 * server-only 保证被客户端引用时构建直接失败，而不是静默拿到空串。
 * 新增变量同步到 .env.example；浏览器可见的 NEXT_PUBLIC_* 在 src/env.ts。
 */
export const serverEnv = {
  DATABASE_URL: process.env.DATABASE_URL ?? "",
  LOG_LEVEL: process.env.LOG_LEVEL ?? "info",
};
