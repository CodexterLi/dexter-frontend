/**
 * Cross-module types for auth / users
 * Match the user DTO of the backend's /api/v1/auth/* and /api/v1/users/* (already converted to camelCase by the request layer).
 */

import type { ApiId } from "./api";

export type UserRole = "user" | "admin";

/** User info (/auth/me and /users/{id} return the same shape) */
export interface UserInfoResponse {
  id: ApiId;
  walletAddress: string;
  role: UserRole;
  /** Invite code; omitted when there is none (the backend does not return null) */
  inviteCode?: string;
  /** Whether the user is activated (subscription / access check completed) */
  isActive: boolean;
  createdAt: string;
}
