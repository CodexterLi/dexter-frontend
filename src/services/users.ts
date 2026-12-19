import { API_PREFIX } from "@/lib/api/contract";
import { request } from "@/lib/api/request";
import type { ApiId } from "@/types";
import type { UserInfoResponse } from "@/types/auth";

/**
 * User service
 * @description Paths match the backend's /api/v1/users/*; the backend currently offers only the current user and lookup by ID.
 */
export const usersApi = {
  /**
   * Get the current user's info
   * @description Returns the same user DTO as /api/v1/auth/me, for use by the users domain.
   */
  getMe(): Promise<UserInfoResponse> {
    return request.get<UserInfoResponse>(`${API_PREFIX}/users/me`);
  },

  /**
   * Get a user by ID
   * @description Looks up the given user; the backend returns the id, walletAddress, role, inviteCode and status.
   * @param id - User ID (UUID string)
   */
  getById(id: ApiId): Promise<UserInfoResponse> {
    return request.get<UserInfoResponse>(`${API_PREFIX}/users/${id}`);
  },
};
