import { AUTH_PATHS } from "@/lib/api/contract";
import { request } from "@/lib/api/request";
import type {
  UserInfoResponse,
} from "@/types/auth";

/**
 * 以下为借鉴参考 立项之后 重新调整
 */

/**
 * 认证服务
 * @description 路径对齐后端 /api/v1/auth/*；仅钱包登录。request 层自动 camel/snake 互转、带 cookie，
 *   并在 401 时自动尝试 /api/v1/auth/refresh 续期。
 */
export const authService = {
  /**
   * 获取当前用户信息
   * @description 返回 id、钱包地址、role、邀请码与激活状态
   */
  getMe(): Promise<UserInfoResponse> {
    return request.get<UserInfoResponse>(AUTH_PATHS.me);
  },

  /**
   * 登出
   * @description 登出并清除认证 Cookie
   */
  logout(): Promise<void> {
    return request.post<void>(AUTH_PATHS.logout, {});
  },
};
