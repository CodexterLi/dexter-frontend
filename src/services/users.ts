import { API_PREFIX } from "@/lib/api/contract";
import { request } from "@/lib/api/request";
import type { ApiId } from "@/types";
import type { UserInfoResponse } from "@/types/auth";

/**
 * 用户服务
 * @description 路径对齐后端 /api/v1/users/*；当前后端只提供当前用户与按 ID 查询。
 */
export const usersApi = {
  /**
   * 获取当前用户信息
   * @description 与 /api/v1/auth/me 返回同一用户 DTO，供用户域调用使用。
   */
  getMe(): Promise<UserInfoResponse> {
    return request.get<UserInfoResponse>(`${API_PREFIX}/users/me`);
  },

  /**
   * 按 ID 获取用户
   * @description 查询指定用户信息，后端会返回 id、walletAddress、role、inviteCode 与状态。
   * @param id - 用户 ID（UUID 字符串）
   */
  getById(id: ApiId): Promise<UserInfoResponse> {
    return request.get<UserInfoResponse>(`${API_PREFIX}/users/${id}`);
  },
};
