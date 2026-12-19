import { env } from "@/env";

function getBaseOrigin() {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  // SSR 兜底
  return "http://localhost:3000";
}

/**
 * 后端 API 的绝对地址（去尾斜杠）；未配置时返回空串表示同源。
 * HTTP 请求走 `@/lib/api/request`（axios 自带 baseURL）不需要它；
 * 只在必须要完整绝对 URL 的场景用：WebSocket / SSE、OAuth 回调跳转、拼下载或分享链接。
 */
export function getApiBaseURL() {
  if (env.NEXT_PUBLIC_API_BASE_URL) {
    return new URL(env.NEXT_PUBLIC_API_BASE_URL, getBaseOrigin())
      .toString()
      .replace(/\/+$/, "");
  }
  return "";
}
