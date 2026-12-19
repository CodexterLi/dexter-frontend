import { z } from "zod";

/**
 * Input validation (zod).
 * A Server Function is a public entry point and the client can send anything, so input must be validated again on the server;
 * types are inferred from the schema, so they are not maintained twice alongside the types layer.
 */
export const greetInputSchema = z.object({
  name: z.string().trim().min(1, "Name must not be empty").max(32, "Name must be at most 32 characters"),
});

export type GreetInput = z.infer<typeof greetInputSchema>;

export function parseGreetInput(input: unknown): GreetInput {
  return greetInputSchema.parse(input ?? {});
}
