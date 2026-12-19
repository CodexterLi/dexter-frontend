/**
 * 服务端 barrel：只给 `src/app/**` 的服务端组件 / 路由 / 脚本用。
 * 客户端组件与 hooks 只能 import `./actions`。
 */
export { greet, pingDatabase, type DatabaseStatus, type Greeting } from "./service";
export { greetInputSchema, parseGreetInput, type GreetInput } from "./schema";
