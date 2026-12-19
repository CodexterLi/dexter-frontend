# Server（Next 自带后端）

`src/server/` 是跑在 Next 服务端的业务代码：数据库访问、第三方 SDK、需要密钥的逻辑。它和 `src/lib/api/`（axios 请求独立后端）是**两条互不替代的路**：

| 场景 | 走哪条路 |
| --- | --- |
| 功能由本项目自己实现（读库、跑计算、调需要密钥的 SDK） | `src/server/<domain>/` + Server Function |
| 功能由独立后端（FastAPI 等）提供 | `src/services/<domain>.ts` + `request`（axios） |

两条路对 features 层是透明的：features 只依赖 `@/hooks/queries`，hook 的 `queryFn` 里调 Server Function 还是 `services`，是实现细节。把一个域从自带后端迁到独立后端时，只改 hook 的 `queryFn`。

## 目录形状

```
server/
  action-result.ts        ok / fail / toFailure / run（服务端通用助手）
  env.ts                  serverEnv：仅服务端环境变量；import "server-only"
  logger.ts               createLogger(scope)：统一时间戳/级别/模块名，LOG_LEVEL 控制阈值
  db.ts                   pg 连接池单例 + query() 便捷封装
  <domain>/
    schema.ts             入参 zod schema + parse*()，类型由 schema 推导
    service.ts            业务逻辑 / 数据访问；import "server-only"
    actions.ts            "use server" 边界：校验 → service → ActionResult
    index.ts              服务端 barrel（仅 app/** 服务端组件、路由、脚本使用）
    README.md
```

`example/` 是模板域，复制改名后删掉它。

## 规则

### 边界

- **客户端只能 import `@/server/<domain>/actions`。** Next 会把 `"use server"` 文件替换成 RPC 存根，service / db 不会进客户端包。features、hooks、components 里出现 `@/server/<domain>/service` 或 `@/server/db` 就是错的。
- **service 与 db 文件第一行写 `import "server-only"`**：一旦被客户端引用，构建直接失败，而不是把密钥打进浏览器。
- `actions.ts` 只能导出 async 函数（`"use server"` 的硬性要求），不要在里面放类型或常量；类型放 `src/types/`（跨层共用）或 `schema.ts`（由 zod 推导）。
- `src/app/**` 的服务端组件可以直接 import `@/server/<domain>`（barrel）拿数据做 SSR，不必绕 action。
- 跨层 DTO 放 `src/types/<domain>.ts`，server 与客户端都从这里取，一处定义。

### 输入输出

- **Server Function 是公开入口**：任何人都能构造请求调用它，入参必须在服务端用 zod 重新校验，不信任客户端。
- **返回 `ActionResult<T>`，不要 throw**：生产环境下 Server Function 抛出的异常会被 Next 脱敏，客户端拿不到原因。用 `run(() => ...)` 包一层，zod 错误自动变成 `validation`，其它异常记日志后只带 message。
- 错误信息是给用户看的中文，不带堆栈、SQL、连接串、密钥；敏感细节只进服务端日志。
- 入参与返回值必须可序列化（plain object / array / 原始类型 / Date）；`Map`、`Set`、class 实例、函数不能过边界。
- 客户端用 `@/lib/action-result` 的 `unwrap()` 把结果对象展开（失败 → throw），交给 React Query 的 error 状态或 toast。

### 分层

```
actions.ts  解析、校验、调 service、包 ActionResult     ← 薄
service.ts  业务规则、事务、缓存、组合多个数据源          ← 厚
db.ts / 第三方 SDK                                      ← 只做 I/O
```

- action 里不写业务逻辑；service 里不感知 Server Function / HTTP / cookies。
- 需要当前用户时，在 action 里从 `cookies()` / `headers()` 取会话并校验，再把用户 ID 传给 service。
- 写操作成功后在 action 里 `revalidatePath` / `revalidateTag`，不要在 service 里做。

### 数据库与缓存

- 脚手架预装 `pg`，`src/server/db.ts` 提供连接池单例 `getPool()` 与只读便捷封装 `query<Row>(sql, params)`；`example/service.ts` 的 `pingDatabase()` 演示怎么用。换 ORM（Prisma / Drizzle）时替换 `db.ts` 的实现即可，service 层接口不变。
- 连接池用 `globalThis` 单例（dev 热重载会反复执行模块），`max` 取小值，连接串只从 `serverEnv.DATABASE_URL` 读（服务端变量不加 `NEXT_PUBLIC_` 前缀）。
- SQL 一律参数化（`$1, $2`），不拼字符串；只在 service / repository 里写 SQL，action 与组件里不出现。
- 只查需要的列；N+1 用一条 SQL 或批量查询解决。
- 计算重、输入稳定的结果在 service 里用 `Map` + TTL 做进程内缓存，并合并进行中的相同请求（inflight）；跨实例缓存再上 Redis。
- 本模板启用了 `cacheComponents`：服务端组件里读请求时信息或随时间变化的数据要在 `Suspense` 边界内，或显式 `"use cache"`。

### 日志

- 服务端日志统一走 `src/server/logger.ts`：`const logger = createLogger("<模块名>")`，然后 `logger.info / warn / error / debug`——统一时间戳、级别、模块 scope，`LOG_LEVEL` 环境变量控制阈值（默认 info）。
- 生产 `next start` / standalone **没有请求日志**（`GET / 200 in 12ms` 是 dev 专属），所以关键业务动作要自己打：入口一条（谁、干什么、参数摘要）、结束一条（耗时、结果规模）、失败一条（error 级，带原始异常）。
- `console.log` 只允许出现在 `logger.ts` 内部；`action-result.ts` 的 `toFailure` 已接入，未捕获异常自动落一条 error。
- 日志里不写密钥、连接串、完整 SQL 与用户敏感数据；需要 JSON 结构化/采样/多输出时换 pino，保持 `createLogger` 接口不变。

### 配置

- 服务端环境变量在 `src/server/env.ts` 集中读取（`serverEnv`，首行 `import "server-only"`，被客户端引用即构建失败；浏览器可见的 `NEXT_PUBLIC_*` 在 `src/env.ts`），并同步到 `.env.example`。
- 不在业务代码里硬编码地址、密钥；本地默认值只允许出现在 `.env.example`。

### 测试与验证

- schema 与 service 是纯函数 / 可注入依赖的函数，优先给它们写单测；action 只做薄壳不单独测。
- 改 `src/server/**` 后跑 `pnpm lint` 与 `pnpm build`：`server-only` 越界、`"use server"` 导出非函数、序列化不合法都只在构建期暴露。

## 什么时候还需要 `src/app/api/` 路由

只有**非 React 客户端**要调用时才建 Route Handler：Webhook 回调、被外部系统 / curl / 定时任务调用、需要流式响应或自定义 header。它应与 action 共用同一个 service，只做 HTTP 适配（解析 → service → `Response.json`），不要为了"像 REST"给已经有 Server Function 的功能再复制一份路由。
