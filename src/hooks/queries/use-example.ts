"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/action-result";
import { greetAction, pingDatabaseAction } from "@/server/example/actions";

/**
 * 模板：客户端如何消费 Server Function（删掉即可）。
 * - 只 import `@/server/<domain>/actions`，Next 会把它替换成 RPC 存根，service / db 不会进客户端包；
 * - `unwrap` 把 ActionResult 的失败转成 throw，交给 React Query 的 error 状态。
 */
export function useGreet() {
  return useMutation({
    mutationFn: async (name: string) => unwrap(await greetAction({ name })),
  });
}

/** 查询型例子：连库自检，失败不重试（连不上就是连不上） */
export function useDatabaseStatus() {
  return useQuery({
    queryKey: ["example", "database-status"],
    queryFn: async () => unwrap(await pingDatabaseAction()),
    retry: false,
  });
}
