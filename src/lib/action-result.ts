import type { ActionResult } from "@/types";

/** 客户端侧：把 Server Function 的结果对象展开成数据或抛错（给 React Query / 事件处理用） */
export function unwrap<T>(result: ActionResult<T>): T {
  if (!result.ok) throw new Error(result.error);
  return result.data;
}
