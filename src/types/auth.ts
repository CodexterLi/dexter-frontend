import type { ApiId } from "./api";

export type UserRole = "user" | "admin";

export interface UserInfoResponse {
  id: ApiId;
  walletAddress: string;
  role: UserRole;
  /** Omitted when absent (the backend does not return null) */
  inviteCode?: string;
  isActive: boolean;
  createdAt: string;
}
