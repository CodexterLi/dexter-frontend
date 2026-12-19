import { AUTH_PATHS } from "@/lib/api/contract";
import { request } from "@/lib/api/request";
import type {
  UserInfoResponse,
} from "@/types/auth";

/**
 * The code below is for reference only; rework it once the project is set up
 */

/**
 * Auth service
 * @description Paths match the backend's /api/v1/auth/*; wallet login only. The request layer converts camel/snake case
 *   automatically, sends cookies, and on a 401 tries /api/v1/auth/refresh to renew the session.
 */
export const authService = {
  /**
   * Get the current user's info
   * @description Returns the id, wallet address, role, invite code and activation status
   */
  getMe(): Promise<UserInfoResponse> {
    return request.get<UserInfoResponse>(AUTH_PATHS.me);
  },

  /**
   * Log out
   * @description Logs out and clears the auth cookies
   */
  logout(): Promise<void> {
    return request.post<void>(AUTH_PATHS.logout, {});
  },
};
