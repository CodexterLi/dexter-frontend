# api · 接口文档

这个项目在两头都有接口：它按共享契约调用独立后端，它自己也向浏览器提供页面和 Server Function。按**调用方**分包，一个包是一类调用方，有自己的前缀和鉴权方式。

- 增、改、删任何接口，都要在同一次改动里更新这里。没更新算没做完。
- 有机器可读的定义时，它是字段的唯一出处；md 只写它表达不了的：调用之后会发生什么、顺序、幂等、省略和 `null` 的区别。

## 通用约定

两个包的约定不同，各写在包的 `README.md` 里。

和独立后端之间的约定（接口前缀、snake_case 字段、UUID 字符串 ID、错误体、分页参数、会话 cookie、令牌、限流）的唯一出处是 [contract.yaml](contract.yaml)：读它开头的 `info.description` 和 `x-contract`。

## 清点

### 共享契约

[contract.yaml](contract.yaml) 是 dexter 各脚手架共用的接口契约，手写，和 `dexter-go`、`dexter-full`、`dexter-python`、`dexter-vite` 里的副本逐字节相同（2026-11-27 用 `shasum` 核对过五份）。

- 它只能整份从别的仓库原样拷过来：不在这里改、不格式化、不移动。`pnpm contract:check` 和同级后端的 `make contract-check` 都按 `docs/api/contract.yaml` 这个路径找它，测试和类型生成也读这个路径。
- 它只约定所有后端都一致的部分：`paths` 里只有健康检查和公钥两个接口约定了响应体，其余只约定「存在且方法一致」。各后端完整的接口定义在各自仓库里（`dexter-go`、`dexter-full` 是 `docs/api/openapi.yaml`）。
- `pnpm gen:api` 从它生成 `src/types/contract.gen.ts`；手写类型和共用常量怎么对齐它、契约变了怎么同步，见根目录 `AGENTS.md` 的 API Contract 一节。

### 路由

`docs.py routes` 不认识 Next.js 的路由，代码里的路由按下面的命令手工数（2026-11-27，提交 `bd450e8`）：

```bash
git ls-files 'src/app/*page.tsx'      # 页面：1 条，/
git ls-files 'src/app/*route.ts'      # route handler：0 条
git grep -n '^export async function' -- 'src/server/*/actions.ts'   # Server Function：2 个
```

另有一个 Proxy（`src/proxy.ts`），对页面请求生效。页面、Server Function 和 Proxy 都写在 [浏览器/](浏览器/01-页面与Server-Function.md)。

### 调用独立后端的接口

`src/services/` 和请求层一共调用 5 个后端接口，其中 3 个在共享契约里，2 个只在 `dexter-go`、`dexter-full` 的接口定义里。清单在 [独立后端/](独立后端/01-认证与用户.md)。

## 不写文档的接口

| 路由 | 理由 |
| --- | --- |
| `/_not-found` | Next 自带的 404 页面，代码里没有对应的文件 |

## 包

| 包 | 调用方 | 前缀 | 鉴权 |
| --- | --- | --- | --- |
| [独立后端/](独立后端/) | 本项目的浏览器端代码，经 `src/services/` 和请求层 | `/api/v1` | 独立后端下发的 HttpOnly 会话 cookie |
| [浏览器/](浏览器/) | 访问站点的浏览器；本项目的客户端组件 | 无 | 无，都能匿名调用 |
