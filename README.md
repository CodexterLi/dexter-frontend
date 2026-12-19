# Drexor Frontend

Drexor 前端 — Next.js 16 + Web3 钱包连接 + UI 组件库 + 响应式布局。

## 技术栈

- **框架**: Next.js 16 (App Router + Turbopack)
- **语言**: TypeScript
- **样式**: Tailwind CSS 4
- **状态管理**: Zustand
- **Web3**: wagmi + viem + RainbowKit
- **UI**: Radix UI + Framer Motion
- **包管理**: pnpm (推荐)

## 快速开始

### 安装依赖

```bash
pnpm install
```

### 配置环境变量

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入必要的配置。

### 启动开发服务器

```bash
pnpm dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看效果。

## 项目结构

```
├── docs/api/contract.yaml  # 各后端脚手架共用的接口契约（逐字节相同的副本）
├── public/                 # 静态资源（保留在根目录）
├── scripts/                # contract-check：比较契约副本
└── src/                    # 源码根目录
    ├── app/                # Next.js App Router 页面
    ├── components/         # React 组件
    │   ├── provider/       # Context Providers
    │   └── ui/             # UI 基础组件
    ├── core/               # 应用核心能力
    │   ├── i18n/           # 国际化上下文、翻译和 locale 工具
    │   ├── notification/
    │   └── settings/
    ├── hooks/              # 跨模块自定义 Hooks 和查询状态封装
    │   └── queries/        # React Query hooks
    ├── lib/                # 通用工具和底层 API client
    │   └── api/            # request、拦截器、错误处理、case 转换、与后端共用的常量
    ├── server/             # Next 自带后端：<domain>/{schema,service,actions,index}.ts
    │   └── example/        # 模板域（复制改名后删除）
    ├── services/           # 业务 API（调用独立后端）
    ├── store/              # Zustand Store
    ├── types/              # 跨模块共享类型；contract.gen.ts（生成）+ contract.ts（契约校验）
    ├── env.ts              # 环境变量
    └── proxy.ts            # 中间件（Next.js 16 Proxy）
```

业务接口统一放到 `src/services/`；`src/lib/api/` 只放请求客户端、拦截器、
错误处理、case 转换等通用基础设施。客户端请求状态封装放到
`src/hooks/queries/`。

由本项目自己实现的后端能力（读库、计算、需要密钥的 SDK）放 `src/server/<domain>/`，
客户端通过 Server Function（`actions.ts`）直接调用，不走 HTTP / axios；规范见
`src/server/README.md`。

## 文档

项目文档在 `docs/`，从 `docs/README.md` 开始读：架构、各业务域的现状、接口、本地开发、待办都在那里。

## 接口契约

`docs/api/contract.yaml` 是各后端脚手架（`dexter-full`、`dexter-go`、`dexter-python`）共用的接口约定，本仓库里的是逐字节相同的副本，不要手改或格式化。
调用独立后端的那条路（`src/lib/api/` + `src/services/`）用三种方式和它对齐：

- **类型**：`pnpm gen:api` 从契约生成 `src/types/contract.gen.ts`；`src/types/contract.ts` 在编译期校验手写类型（错误体）与生成类型一致，不一致时 `pnpm typecheck` 和 `pnpm build` 失败。`pnpm gen:api:check` 检查生成文件没有过期。
- **常量**：接口前缀和认证路径集中在 `src/lib/api/contract.ts`；`src/lib/api/contract.test.mjs` 读取契约逐项核对，随 `pnpm test` 运行（Node 自带的测试运行器，需要 Node 22.18+）。
- **副本**：`pnpm contract:check` 把契约和同级目录下 `../dexter-full`、`../dexter-go`、`../dexter-python` 的副本逐字节比较，没有的仓库跳过。

契约更新后：把新的 `contract.yaml` 原样拷过来 → `pnpm gen:api` → `make check`，按报错改手写类型和常量 → `pnpm contract:check`。细则见 `AGENTS.md` 的 API Contract。

## Makefile 命令

本项目提供 Makefile 简化常用操作：

```bash
# 查看帮助
make help

# 从脚手架初始化新项目
make init PROJECT_NAME=my-app PROJECT_TITLE="My App" PROJECT_DESC="App description"

# 升级所有依赖到最新版本（TypeScript 固定在 6.x：typescript-eslint 尚不支持 7，升上去 lint 会失败）
make upgrade

# 一次跑完 lint、类型检查、测试、文档检查和「生成类型是否过期」的检查
make check

# 核对 docs/ 和代码对不对得上（需要 dx-docs skill，没装时跳过）
make docs-check

# 契约更新后重新生成 src/types/contract.gen.ts
make gen-api

# 契约副本与同级目录下各后端仓库的副本逐字节比较
make contract-check

# 清理临时文件
make clean

# 清理构建缓存
make clean-cache
```

## 部署

推荐使用 [Vercel](https://vercel.com) 部署 Next.js 应用。

```bash
pnpm build
```

## License

MIT
