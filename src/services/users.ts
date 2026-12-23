import { API_PREFIX } from "@/lib/api/contract";
import { request } from "@/lib/api/request";
import type { ApiId } from "@/types";
import type { UserInfoResponse } from "@/types/auth";

export const usersApi = {
  getMe(): Promise<UserInfoResponse> {
    return request.get<UserInfoResponse>(`${API_PREFIX}/users/me`);
  },

  getById(id: ApiId): Promise<UserInfoResponse> {
    return request.get<UserInfoResponse>(`${API_PREFIX}/users/${id}`);
  },
};
