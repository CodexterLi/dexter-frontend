# dexter-frontend

[English](README.md) | 简体中文

Next.js 16 前端脚手架。通过共享接口契约和 dexter 的后端脚手架（`dexter-go`、`dexter-full`、`dexter-python`）对接，也可以用 Server Function 跑自己的后端代码。

## 技术栈

- **框架**：Next.js 16（App Router、Turbopack、React Compiler、Cache Components）
- **语言**：TypeScript
- **样式**：Tailwind CSS 4，深浅色主题（next-themes）
- **数据**：TanStack Query；调独立后端用 axios；自带后端用 Server Function + PostgreSQL（`pg`）
- **状态**：Zustand
- **校验**：zod
- **多语言**：英文和简体中文，内置的小模块（`src/core/i18n/`）
- **包管理**：pnpm

## 快速开始

需要 Node.js 22.18 或更高（测试直接运行 `.ts` 文件）。

```bash
pnpm install
cp .env.example .env   # 再按需编辑 .env
pnpm dev               # http://localhost:3000
```

首页会用 `DATABASE_URL` 检查数据库连接；其余部分不需要数据库。

## 项目结构

```
├── docs/                   # 项目文档，从 docs/README.md 开始；api/contract.yaml 是共享接口契约
├── public/                 # 静态资源（保留在根目录）
├── scripts/                # contract-check：比较契约副本
└── src/
    ├── app/                # Next.js App Router 页面
    ├── components/
    │   ├── provider/       # 全局 Provider（React Query、主题、多语言）
    │   └── ui/             # 业务无关的组件
    ├── core/
    │   └── i18n/           # 语言、文案、服务端和客户端的取用函数
    ├── features/           # 业务域：每个域的组件和 hook
    ├── hooks/
    │   └── queries/        # React Query hooks
    ├── lib/                # 通用工具
    │   └── api/            # 请求客户端、拦截器、错误处理、大小写转换、与后端共用的常量
    ├── server/             # 自带后端：<domain>/{schema,service,actions,index}.ts
    │   └── example/        # 模板域（复制改名后删除）
    ├── services/           # 调独立后端的业务接口
    ├── store/              # Zustand Store
    ├── types/              # 跨模块共享类型；contract.gen.ts（生成）+ contract.ts（契约校验）
    ├── env.ts              # 浏览器可见的配置
    └── proxy.ts            # Next.js 16 的 Proxy（原中间件）
```

业务接口统一放到 `src/services/`；`src/lib/api/` 只放请求客户端、拦截器、错误处理、大小写转换等通用基础设施。客户端请求状态封装放到 `src/hooks/queries/`。

由本项目自己实现的后端能力（读库、计算、需要密钥的 SDK）放 `src/server/<domain>/`，客户端通过 Server Function（`actions.ts`）直接调用，不走 HTTP / axios；规范见 `src/server/README.md`。

## 文档

项目文档在 `docs/`，从 `docs/README.md` 开始读：架构、各业务域的现状、接口、本地开发、待办都在那里。

## 接口契约

`docs/api/contract.yaml` 是各后端脚手架（`dexter-full`、`dexter-go`、`dexter-python`）共用的接口约定，本仓库里的是逐字节相同的副本，不要手改或格式化。调用独立后端的那条路（`src/lib/api/` + `src/services/`）用三种方式和它对齐：

- **类型**：`pnpm gen:api` 从契约生成 `src/types/contract.gen.ts`；`src/types/contract.ts` 在编译期校验手写类型（错误体）与生成类型一致，不一致时 `pnpm typecheck` 和 `pnpm build` 失败。`pnpm gen:api:check` 检查生成文件没有过期。
- **常量**：接口前缀和认证路径集中在 `src/lib/api/contract.ts`；`src/lib/api/contract.test.mjs` 读取契约逐项核对，随 `pnpm test` 运行（Node 自带的测试运行器）。
- **副本**：`pnpm contract:check` 把契约和同级目录下 `../dexter-full`、`../dexter-go`、`../dexter-python` 的副本逐字节比较，没有的仓库跳过。

契约更新后：把新的 `contract.yaml` 原样拷过来 → `pnpm gen:api` → `make check`，按报错改手写类型和常量直到通过 → `pnpm contract:check`。细则见 `AGENTS.md` 的 API Contract。

## Makefile 命令

```bash
make install         # pnpm install
make dev             # pnpm dev
make build           # pnpm build
make lint            # ESLint
make typecheck       # tsc --noEmit
make test            # Node 自带的测试运行器
make check           # lint、类型检查、测试、文档检查，最后检查生成的契约类型有没有过期
make docs-check      # 核对 docs/ 和代码对不对得上（需要 dx-docs skill，没装时跳过）
make gen-api         # 契约更新后重新生成 src/types/contract.gen.ts
make contract-check  # 契约和同级目录下各后端仓库的副本逐字节比较
make upgrade         # 把所有依赖升到最新（TypeScript 固定在 6.x：typescript-eslint 还不支持 7）
```

## 部署

仓库里没有部署配置，按标准的 Next.js 应用构建：

```bash
pnpm build
pnpm start
```

## License

[MIT](LICENSE)
