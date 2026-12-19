/**
 * 浏览器可见的配置：NEXT_PUBLIC_ 前缀，会打进客户端包。
 * 仅服务端的变量放 src/server/env.ts（serverEnv，受 server-only 保护）。
 */
export const env = {
  /** 后端基址：HTTP 请求前缀（axios baseURL），也用于推导 WS 等绝对地址；空 = 同源 */
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "",
  NEXT_PUBLIC_STATIC_WEBSITE_ONLY:
    process.env.NEXT_PUBLIC_STATIC_WEBSITE_ONLY ?? "false",
};
