import { z } from "zod";

/**
 * 入参校验（zod）。
 * Server Function 是公开入口，客户端传什么都可能，所以必须在服务端重新校验；
 * 类型从 schema 推导，避免与 types 层重复维护。
 */
export const greetInputSchema = z.object({
  name: z.string().trim().min(1, "名字不能为空").max(32, "名字最长 32 个字符"),
});

export type GreetInput = z.infer<typeof greetInputSchema>;

export function parseGreetInput(input: unknown): GreetInput {
  return greetInputSchema.parse(input ?? {});
}
