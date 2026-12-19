import type { ActionResult } from "@/types";

/** Client side: unwrap a Server Function result into its data, or throw (for React Query / event handlers) */
export function unwrap<T>(result: ActionResult<T>): T {
  if (!result.ok) throw new Error(result.error);
  return result.data;
}
