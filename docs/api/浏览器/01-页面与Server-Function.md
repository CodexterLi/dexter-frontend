# 01 · 页面与 Server Function

> 首页、对页面请求生效的 Proxy，以及模板域 `example` 的两个 Server Function。模板域复制改名后要删掉，它的两个函数会跟着消失。

## 接口一览

| 类型 | 入口 | 做什么 | 请求 | 响应 | 错误 |
| --- | --- | --- | --- | --- | --- |
| 页面 | `GET /` | 首页：标题、语言和主题按钮、数据库连接状态 | 无 | HTML | 连库失败也返回页面，见下文 |
| Proxy | 所有页面路径上的 `?invite_code=` | 把邀请码写进 cookie | 查询参数 `invite_code` | 原请求的响应，带 `Set-Cookie` | 无 |
| Server Function | `greetAction(input)` | 模板：返回一句问候 | [GreetInput](#greetinput) | [ActionResult](#actionresult)，数据是 [Greeting](#greeting) | `validation`、`internal` |
| Server Function | `pingDatabaseAction()` | 模板：连库自检 | 无 | [ActionResult](#actionresult)，数据是 [DatabaseStatus](#databasestatus) | `internal` |

两个 Server Function 都在模板域里，客户端的入口是 `src/hooks/queries/use-example.ts` 里的两个 hook；现在没有组件使用它们。

## 各接口说明

### GET /

- 服务端组件直接调模板域的连库自检，不经过 Server Function。
- 构建时预渲染成静态外壳；连库状态那一行在 `Suspense` 里，请求时流式补上，等待时显示「正在连接数据库…」。文案按访客的语言出，规则见 [features/界面/](../../features/界面/01-语言与主题.md)。
- 连上时显示数据库版本的前两个词和数据库当前时间；连不上时显示「数据库未连接：」加错误原文和「（检查 .env 的 DATABASE_URL）」，英文界面是 `Database unavailable: … (check DATABASE_URL in .env)`。错误原文会显示给任何访客，记在 [todo/](../../todo/README.md) 的 06。

### Proxy：?invite_code=

- 对页面路径生效；静态资源、带扩展名的路径、以 `/api` 开头的路径不经过它。
- 参数非空时写 cookie，规则见 [features/邀请/](../../features/邀请/01-邀请码.md)。

### greetAction

- 纯计算，没有副作用，可以重复调用。
- 入参先在服务端按 [GreetInput](#greetinput) 校验，不信任客户端的类型。

### pingDatabaseAction

- 执行一条只读查询，取数据库当前时间和版本。
- 连接或查询失败时返回 `internal`，错误说明是数据库驱动的原文。

## 数据结构

### ActionResult

来源：`src/types/action-result.ts`

| 字段 | 类型 | 必填 | 含义 |
| --- | --- | --- | --- |
| `ok` | boolean | 是 | 成功为 `true` |
| `data` | 见各函数 | 当 `ok` 为 `true` 时 | 结果 |
| `error` | string | 当 `ok` 为 `false` 时 | 给用户看的错误说明 |
| `code` | string，见下表 | 否 | 错误类别；不填时按 `internal` 理解 |

| `code` | 什么时候 |
| --- | --- |
| `validation` | 入参没通过校验。`error` 是所有校验信息用 `; ` 连起来 |
| `internal` | 其它异常。`error` 是异常的原文，没有原文时是 `Unknown error`；服务端日志另记一条 error |
| `unauthorized` | 类型里有，现在没有代码返回它 |
| `not_found` | 类型里有，现在没有代码返回它 |

入参和返回值只能是可以序列化的普通对象、数组、原始类型和 `Date`。

### GreetInput

来源：`src/server/example/schema.ts`

| 字段 | 类型 | 必填 | 约束 | 含义 |
| --- | --- | --- | --- | --- |
| `name` | string | 是 | 去掉首尾空格后 1 到 32 个字符 | 称呼 |

只有空格的称呼返回 `Name must not be empty`，超长返回 `Name must be at most 32 characters`。入参整个省略或缺 `name` 时同样返回 `validation`，提示是 zod 的默认文字。

### Greeting

来源：`src/server/example/service.ts`

| 字段 | 类型 | 含义 |
| --- | --- | --- |
| `message` | string | `Hello, ` 加称呼 |
| `at` | string（ISO 8601 时间） | 生成的时间 |

### DatabaseStatus

来源：`src/server/example/service.ts`

| 字段 | 类型 | 含义 |
| --- | --- | --- |
| `now` | string（ISO 8601 时间） | 数据库当前时间 |
| `version` | string | PostgreSQL 的版本字符串 |
