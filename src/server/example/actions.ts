"use server";

import type { ActionResult } from "@/types";

import { run } from "@/server/action-result";
import { parseGreetInput } from "./schema";
import { greet, pingDatabase, type DatabaseStatus, type Greeting } from "./service";

/**
 * The "use server" boundary: the only server file the client is allowed to import.
 * Every export is an async function; input goes through the schema first, then to the service; returns an ActionResult.
 */
export async function greetAction(input: unknown): Promise<ActionResult<Greeting>> {
  return run(() => greet(parseGreetInput(input)));
}

/** An example with no input: database self-check */
export async function pingDatabaseAction(): Promise<ActionResult<DatabaseStatus>> {
  return run(() => pingDatabase());
}
