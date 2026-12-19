"use server";

import type { ActionResult } from "@/types";

import { run } from "@/server/action-result";
import { parseGreetInput } from "./schema";
import { greet, pingDatabase, type DatabaseStatus, type Greeting } from "./service";

/**
 * "use server" 边界：客户端唯一允许 import 的服务端文件。
 * 每个导出都是 async 函数；入参先过 schema，再交给 service；返回 ActionResult。
 */
export async function greetAction(input: unknown): Promise<ActionResult<Greeting>> {
  return run(() => greet(parseGreetInput(input)));
}

/** 无入参的例子：连库自检 */
export async function pingDatabaseAction(): Promise<ActionResult<DatabaseStatus>> {
  return run(() => pingDatabase());
}
