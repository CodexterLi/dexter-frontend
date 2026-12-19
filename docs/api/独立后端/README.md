# 独立后端

> 调用方：本项目的浏览器端代码，经 `src/services/` 和请求层｜前缀：`/api/v1`｜鉴权：独立后端下发的 HttpOnly 会话 cookie

这个包写的是本项目怎么调用独立后端（`dexter-go` / `dexter-full`），不是后端接口的完整参考：后端的字段定义以它自己仓库的接口定义为准，所有后端共同遵守的部分以 [../contract.yaml](../contract.yaml) 为准。

## 调用约定

下面是请求层在契约之上加的处理，业务代码看到的都是处理之后的样子。

### 地址和请求

- 基址取 `NEXT_PUBLIC_API_BASE_URL`，留空表示和页面同源。Next 里没有 `/api` 路由，也没有把 `/api` 转发到后端的配置，所以留空时请求打到 Next 自己，接不到后端。
- 请求体是 JSON，超时 20 秒，默认带 cookie。
- 请求体和查询参数的 key 从 camelCase 转成 snake_case，成功响应的 key 从 snake_case 转回 camelCase。转换递归处理嵌套对象和数组，`Date`、`File` 这类非普通对象原样保留。失败响应的 key 不转换。
- 契约里所有字段名和分页参数名转换一圈后不变，由 `src/lib/api/contract.test.mjs` 检查。

### 失败

所有失败都变成同一种错误对象，带四个字段：

| 字段 | 含义 |
| --- | --- |
| `status` | HTTP 状态码；超时、断网、请求没发出去时是 `0` |
| `reason` | 后端错误体里 `ErrorInfo` 的 `reason`，比如 `NOT_FOUND`。只有后端按契约回答时才有；分支和翻译都按它 |
| `detail` | 可以展示的说明：后端的 `detail` 或 `error.message`，没有就用 HTTP 状态文字 |
| `message` | 后端的 `message` 或 `error.message`；没有时等于 `detail` |

请求层自己产生的三种失败，`detail` 是固定的英文：超时 `Request timed out`，断网 `Network error, please check your network connection`，请求配置错误 `Request configuration error: ` 加原因。除了超时，每次失败都在浏览器控制台打一行 `detail`。

所有后端都会用到的 reason 和对应的状态码见 [../contract.yaml](../contract.yaml) 的 `x-contract.errors`；请求层的 `ERROR_REASONS` 和它一一对应，由测试核对。

### 401

收到 401 时请求层先续期一次再重放原请求，机制和后果见 [features/认证/](../../features/认证/01-登录与会话.md)。

## 篇目

| 篇 | 内容 |
| --- | --- |
| [01-认证与用户](01-认证与用户.md) | 调用的 5 个接口，以及契约里有、还没调用的接口 |
