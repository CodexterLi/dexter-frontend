/**
 * 认证 / 用户相关的跨模块类型
 * 与后端 /api/v1/auth/* 与 /api/v1/users/* 的用户 DTO 对齐（request 层已转成 camelCase）。
 */

import type { ApiId } from "./api";

export type UserRole = "user" | "admin";

/** 用户信息（/auth/me 与 /users/{id} 返回同一结构） */
export interface UserInfoResponse {
  id: ApiId;
  walletAddress: string;
  role: UserRole;
  /** 邀请码；没有时不出现（后端不返回 null） */
  inviteCode?: string;
  /** 是否已激活（完成订阅 / 准入校验） */
  isActive: boolean;
  createdAt: string;
}
