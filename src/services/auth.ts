import { AUTH_PATHS } from "@/lib/api/contract";
import { request } from "@/lib/api/request";
import type { UserInfoResponse } from "@/types/auth";

export const authService = {
  getMe(): Promise<UserInfoResponse> {
    return request.get<UserInfoResponse>(AUTH_PATHS.me);
  },

  logout(): Promise<void> {
    return request.post<void>(AUTH_PATHS.logout, {});
  },
};
