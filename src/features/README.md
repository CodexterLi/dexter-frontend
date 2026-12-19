# Features

按**业务域**组织的功能模块。每个子目录拥有该域的视图、hooks、类型,并通过唯一的 `index.ts` barrel 对外暴露。

这份文档记录**拆解逻辑**——即"一段代码应该放哪"的判定规则。改动目录结构前先读这里。

## Domains

| 域 | 职责 |
| --- | --- |
| `account/` | 用户账户:资料、订阅状态、设置 |
| `admin/` | 管理后台:用户、资金、策略、看板 |
| `assets/` | 资产:总览、账本、提现、收益 |
| `home/` | 首页:信号台、概览 |
| `invite/` | 邀请与推荐、合伙人 |
| `onboarding/` | 准入门禁:钱包连接、订阅校验 |
| `subscription/` | 订阅支付 |
| `trade/` | 交易:订单、凭据、策略、盈亏、执行台 |

新增一个域 = 复制任一 feature 的形状。

## Structure

每个域都是同一种形状:

```
features/<domain>/
  components/   # 该域的视图组件(kebab-case;可再按子域分文件夹)
  hooks/        # 仅该域使用的组合 hook(use-*.ts;没有就不建此文件夹)
  types.ts      # 该域的领域类型(大到需要拆分前,保持单文件)
  index.ts      # 公共入口 —— 只从这里 re-export 对外的东西
  README.md     # 域内说明
```

对外一律通过 barrel 引入:

```ts
import { InviteView } from "@/features/invite";
```

域内文件之间用**相对路径**(`./` `../`);跨域、跨共享层用 `@/` **绝对路径**。

## 拆解逻辑:一段代码放哪?

### 组件

- **业务无关、任意域可复用** → `@/components/*`(`ui` / `common` / `brand` / `layout` / `provider`)。
- **只服务某个域** → `features/<域>/components/`。
- 判据:它一旦开始依赖具体业务数据/类型,就属于 feature,不许留在 `components/`。

### Hooks —— 这是最容易放错的地方

分两类,分界线是**"它在组织哪种东西"**:

- **组合 / 编排 hook**(为某个视图把多个查询 + 本地状态揉成一个,只服务本域)
  → `features/<域>/hooks/`。例:`use-account-data`、`use-invite-data`。
- **原始服务端状态 hook / 跨切面基础设施**
  → 留在共享的 `@/hooks/*`,**不要**塞进 feature。
  - `@/hooks/queries/*` —— TanStack Query 数据层。多个是**跨域共用**的
    (`use-funds` 被 assets/invite/trade/layout 共用;`use-profits`/`use-credentials`/`use-signal-stream` 被 home+trade 共用)。
  - `@/hooks/auth/*` —— 鉴权,几乎每个域都用。
  - `@/hooks/use-mobile`、`use-global-shortcuts` —— 全局工具。

> **为什么数据层不拆进 feature?** 因为拆了会把**单个域自己的数据打散**:trade 同时用 `useOrders`(单域)和 `useProfits`(与 home 共用),若"单域的迁进去、共享的留下",trade 的数据 hook 就被劈成两半。数据层的价值在于**完整且内聚**(共享 query key、跨域失效),所以整层留在 `@/hooks/queries`。

### 其它共享层(都不拆进 feature)

`@/services`(接口)、`@/types`(跨域领域类型)、`@/lib`(基础设施)、`@/core`——保持共享。

## Rules

- 一个 feature **可以** import:`@/components/*`、`@/hooks/*`、`@/services`、`@/types`、`@/lib`、`@/core`。
- 一个 feature **不得** import 另一个 feature 的内部文件。两域要共享,把它上提到 `@/components`、`@/hooks` 或 `@/lib`。
  (当前 `admin` 会读多个域的数据——通过共享的 `@/hooks/queries` / `@/services`,而不是直接 import 别的 feature。)
- `@/components/*` 永远**不 import** `@/features/*`(依赖方向单向)。
- 领域类型跟着拥有它的域走;设计系统(`@/components/ui`)保持业务中立。
