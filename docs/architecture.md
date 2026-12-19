# 系统架构

> 一句话：一个 Next.js 16（App Router）应用。同一个 Next 进程渲染页面、运行 Proxy、执行 Server Function 并直连 PostgreSQL；浏览器里的代码另外直接请求独立后端（`dexter-go` / `dexter-full`）的 `/api/v1` 接口。

仓库名和 `package.json` 里的名字都是 `dexter-frontend`，页面标题是 Dexter。这是 dexter 系列的前端脚手架：只有一个首页，业务模块都还是空目录。每个业务域的细节在 [features/](features/)，这里只留总览。

## 1. 总览

```mermaid
flowchart LR
  Browser["浏览器"] --> Next["Next 进程"]
  Browser --> Backend["独立后端"]
  Next --> PG[("PostgreSQL")]
  Next -. 构建时 .-> Fonts["Google Fonts"]
```

箭头是「谁调谁」。浏览器到独立后端这条由浏览器里的 axios 直接发出，带着后端下发的会话 cookie，不经过 Next 进程。Next 进程现在只在首页的连库自检里用到 PostgreSQL。

## 2. 运行单元

| 单元 | 职责 | 入口 | 怎么部署 |
| --- | --- | --- | --- |
| Next 进程（服务端） | 渲染页面；对页面请求运行 Proxy；执行 Server Function；读 PostgreSQL | `src/app/layout.tsx`、`src/proxy.ts`、`src/server/` | `pnpm build` 后 `pnpm start`。仓库里没有部署配置，实际怎么部署由各项目定 |
| 浏览器端代码 | 客户端组件；React Query、主题、语言的 Provider；用 axios 请求独立后端 | `src/components/provider/index.tsx` | 随 Next 的构建产物下发 |

独立后端是另一个仓库里的服务，不在这里部署；这个项目只按共享契约调用它，见 [api/独立后端/](api/独立后端/README.md)。

## 3. 目录与模块边界

```text
src/
├── app/          页面和根布局（现在只有首页）
├── proxy.ts      Next 的 Proxy：页面请求先过它
├── components/   ui/ 是业务无关的组件库，provider/ 是全局 Provider
├── features/     业务模块，一个域一个子目录（account、invite，都是空的）
├── hooks/        跨模块的 hook；queries/ 是 React Query 数据层
├── services/     调独立后端的业务接口
├── lib/          通用工具；api/ 是请求层
├── core/         全局能力：语言
├── server/       自带后端：一个域一个子目录（example 是模板）
├── store/        Zustand 状态
├── types/        跨模块类型；契约生成的类型和编译期校验
└── env.ts        浏览器可见的配置
```

| 模块 | 管什么 | 不管什么 |
| --- | --- | --- |
| `src/lib/api/` | 请求客户端、拦截器、错误归一化、key 的大小写转换、和后端共用的常量 | 业务接口、React Query hook |
| `src/services/` | 调独立后端的业务接口，一个文件一组 | 本项目自己实现的后端能力 |
| `src/server/` | 本项目自己实现的后端能力：读库、需要密钥的逻辑 | 调独立后端 |
| `src/features/` | 一个业务域的组件、组合 hook、类型 | 跨域共用的数据层，留在 `src/hooks/queries/` |
| `src/components/ui/` | 业务无关的组件库 | 业务代码 |
| `src/core/` | 语言 | 业务 |

每个目录放什么的判定规则写在跟着代码的说明里：[src/features/README.md](../src/features/README.md)、[src/server/README.md](../src/server/README.md)。必须遵守的规则在根目录的 `CLAUDE.md` / `AGENTS.md`。

## 4. 分层与依赖方向

```mermaid
flowchart TD
  App["app"] --> Features["features"]
  App --> ServerDomain["server 域"]
  Features --> UI["components/ui"]
  Features --> Queries["hooks/queries"]
  Queries --> Actions["server 域的 actions"]
  Queries --> Services["services"]
  Actions --> ServerDomain
  Services --> LibApi["lib/api"]
  ServerDomain --> DB["server/db"]
```

箭头是「可以 import」。

| 层 | 职责 | 可以依赖 | 不可以 |
| --- | --- | --- | --- |
| `app` | 路由、布局；服务端组件可以直接调 server 域取数据做首屏 | 下面所有层 | |
| `features` | 业务域的视图和组合 hook | `components`、`hooks`、`services`、`lib`、`core`、`types` | 别的 feature 的内部文件 |
| `hooks/queries` | React Query 数据层，跨域共用 | server 域的 `actions`、`services` | |
| server 域的 `actions` | `"use server"` 边界：校验输入、调 service、包成统一结果 | 同域的 `schema`、`service` | 写业务逻辑 |
| server 域的 `service` | 业务逻辑和数据访问，只在服务端运行 | `db`、第三方 SDK、服务端配置 | 感知 HTTP、cookie、Next API |
| `services` | 调独立后端的业务接口 | `lib/api` | |
| `components/ui` | 组件库 | `lib`、`hooks`、`core` | `features` |

客户端代码只能 import server 域的 `actions`：Next 把 `"use server"` 文件换成远程调用的存根，`service` 和 `db` 带着 `import "server-only"`，被客户端引用时构建直接失败。

## 5. 数据与外部依赖

| 依赖 | 用来做什么 | 谁在用 | 挂了会怎样 |
| --- | --- | --- | --- |
| 独立后端（`dexter-go` / `dexter-full`） | 登录会话、用户 | `src/services/`，经 `src/lib/api/request.ts` | 调用方拿到统一的错误对象。现在没有页面调用它 |
| PostgreSQL | 自带后端的数据 | `src/server/db.ts`（连接池最多 4 个连接，连接超时 5 秒） | 首页显示「数据库未连接」和错误原文，页面其余部分照常 |
| Google Fonts | 根布局的 Inter 字体，由 `next/font/google` 在构建和开发时下载后自托管 | `src/app/layout.tsx` | 断网时的表现未验证 |
| 同级仓库的契约副本 | `pnpm contract:check` 逐字节比较 | `scripts/contract-check.mjs` | 找不到的仓库跳过 |

浏览器里存的东西：cookie `locale`（语言，一年）、`invite_code`（邀请码，30 天）；localStorage 的 `theme`（主题，next-themes 的默认键）、`auth-storage`（登录态 store，见 [features/认证/](features/认证/01-登录与会话.md)）。会话 cookie `access_token` / `refresh_token` 由独立后端下发，HttpOnly，前端读不到。

配置项见 [dev/02-配置项.md](dev/02-配置项.md)。

## 6. 关键流程

### 6.1 首页的服务端渲染

首页是服务端组件，直接 import server 域的入口取数据，不经过 Server Function。这条路只能用在服务端组件、route handler 和脚本里。首页的具体行为见 [api/浏览器/](api/浏览器/01-页面与Server-Function.md)。

### 6.2 客户端调自带后端

客户端经 `hooks/queries` 里的 hook 调 Server Function。Server Function 不抛异常，返回一个统一的结果对象（成功带数据，失败带给用户看的错误说明和错误类别）；hook 再把失败展开成异常交给 React Query。现在只有模板域的两个 hook 演示这条路，没有组件使用它们。接口见 [api/浏览器/](api/浏览器/01-页面与Server-Function.md)。

### 6.3 客户端调独立后端

```mermaid
sequenceDiagram
  participant C as 浏览器代码
  participant R as 请求层
  participant B as 独立后端
  C->>R: services 里的调用
  R->>B: camelCase 转 snake_case，带 cookie
  B-->>R: 401
  R->>B: 续期一次
  R->>B: 重放原请求
  B-->>R: 响应
  R-->>C: snake_case 转 camelCase
```

401 续期的细节见 [features/认证/01-登录与会话.md](features/认证/01-登录与会话.md)，请求层的约定见 [api/独立后端/](api/独立后端/README.md)。

## 7. 架构决策

系统级的取舍。一个域之内的取舍写在对应 feature 文档的第 4 节。日期取自引入它的提交。

| 日期 | 决定 | 为什么，以及为什么不选另一种 |
| --- | --- | --- |
| 2026-07-03 | 源码放 `src/`，`public/` 留在根目录，`@/*` 指向 `src/*` | 未记录 |
| 2026-07-03 | 开启 React Compiler 和 `cacheComponents` | `next.config.ts` 的注释：前者自动 memo 化、构建会变慢；后者是 PPR 和 `"use cache"` 的开关。为什么不选默认配置未记录 |
| 2026-07-07 | 数据层 hook 整层留在 `src/hooks/queries/`，不拆进各个 feature | `src/features/README.md`：多个域共用同一批查询，按域拆会把一个域的数据 hook 劈成两半；整层放一起才能共享 query key、跨域失效 |
| 2026-08-23 | 本项目自己实现的后端能力走 `src/server/` + Server Function，不走 HTTP；route handler 只给 webhook、外部系统、流式响应这类非 React 调用方 | `src/server/README.md`：两条路对 features 透明，一个域从自带后端迁到独立后端时只改 hook 的 `queryFn`；不为了「像 REST」把已有 Server Function 的功能再做一份路由 |
| 2026-08-23 | Server Function 返回结果对象，不抛异常 | 生产环境里 Next 会把 Server Function 抛出的异常脱敏，客户端拿不到原因 |
| 2026-08-25 | 服务端配置集中在 `src/server/env.ts`，带 `import "server-only"` | 被客户端引用时构建失败，而不是静默拿到空串或把密钥打进客户端包 |
| 2026-11-23 | 会话放在后端下发的 HttpOnly cookie 里，前端不发 CSRF token | 后端按请求来源拦截跨源写请求（共享契约）。为什么不用 `Authorization` 头未记录 |
| 2026-11-23 | TypeScript 固定在 6.x | `eslint-config-next` 带的 `typescript-eslint` 不支持 TypeScript 7，升上去 `pnpm lint` 失败 |
| 2026-11-24 | 共享接口契约逐字节拷进本仓库，用三道检查对齐：从契约生成类型并在编译期比对手写类型、测试核对共用常量、和同级仓库的副本逐字节比较 | 和各后端脚手架用同一份契约、各自检查自己（`docs/api/contract.yaml` 的文件头）。为什么不从后端的完整接口定义生成客户端未记录 |
| 2026-12-19 | 多语言用自己写的小模块：语言存在 cookie，服务端组件读 cookie 和浏览器语言，静态外壳由客户端换成访客的语言 | 开了 `cacheComponents`，根布局读 cookie 会让整页失去预渲染，所以只在 `Suspense` 里的服务端组件读。原来从 DeerFlow 带来的翻译表、本地设置、组件库和后端地址工具都没有被使用，删掉；多语言和全局样式重写，不再带它的代码 |
