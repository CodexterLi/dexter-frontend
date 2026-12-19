# todo · 要做的和搁置的

两张表：接下来要做的事，和明确知道存在、现在决定不处理的问题。

- 属于某个业务域的待办，细节在那一篇 feature 的第 3 节，这里只占一行并链接过去。
- 一句话说得清的事项直接在表里加一行，说不清的才单独建文件（`NN-主题.md`）。搁置的问题都要有文件。
- 要做的事做完了，从表里删掉这一行，变化记进 [../changelog/](../changelog/)。
- 搁置的问题解决了，状态改成 `✅ 已解决` 并指向落地的文档，文件留着；后来发现问题本身不成立，直接删掉。

## 要做

按优先级从上到下。P0：不做会出事故，或者挡着别的事。P1：这一轮要做。P2：想做，还没排期。

下面的事项都是 2026-11-27 建文档时对着代码发现的，优先级还没有人排，先写 P2。标「待用户回答」的是只有用户知道答案的问题；其余是代码、配置和说明之间对不上的地方，记下来由负责人判断，建文档时没有改代码。

| 编号 | 事项 | 优先级 | 状态 |
| --- | --- | --- | --- |
| 01 | 待用户回答：Drexor 指什么、产品给谁用、解决什么、不做什么。答案补进 [product/01-产品概览](../product/01-产品概览.md) | P2（还没排） | ⬜ 要做 |
| 02 | 待用户回答：`src/features/README.md` 列的八个域（account、admin、assets、home、invite、onboarding、subscription、trade）是不是产品规划、先做哪几个。代码里只有 account、invite 两个空目录；那份说明提到的 `use-funds`、`use-profits`、`use-credentials`、`use-signal-stream`、`@/hooks/auth/*`、`use-account-data`、`use-invite-data` 都不存在 | P2（还没排） | ⬜ 要做 |
| 03 | 待用户回答：钱包登录做不做、用哪套库。根目录 `README.md` 的开头和「技术栈」写着 Web3 钱包连接（wagmi + viem + RainbowKit），`package.json` 和代码里都没有；共享契约已定义钱包登录接口。见 [features/认证](../features/认证/01-登录与会话.md#3-待办与进度) | P2（还没排） | ⬜ 要做 |
| 04 | 前端的用户类型和后端对不上：`src/types/auth.ts:11-20` 要求 `role`、可选 `inviteCode`，`isActive` 注释成「完成订阅 / 准入校验」；`dexter-go`、`dexter-full` 的 `UserResponse` 没有这两个字段，`is_active` 是「账户是否可用」（2026-11-27 读）。以哪边为准待确认，见 [features/账户](../features/账户/01-用户资料.md) | P2（还没排） | ⬜ 要做 |
| 05 | `.env.example:7` 写的是 `BACKTEST_DATABASE_URL`，代码读 `DATABASE_URL`（`src/server/env.ts:9`），照着拷的配置连不上库；`.env.example:6` 的注释说服务端变量「只在 src/env.ts 读取」，实际在 `src/server/env.ts` | P2（还没排） | ⬜ 要做 |
| 06 | 错误原文直接给到浏览器：`src/server/action-result.ts:34-37` 把任意异常的 message 返回给客户端，首页 `src/app/page.tsx:18` 把连库错误原文显示给访客；`src/server/README.md` 要求错误信息不带连接串等细节。是不是有意的待确认 | P2（还没排） | ⬜ 要做 |
| 07 | `src/lib/api/request.ts:209-212` 的注释说 Next 把 `/api/*` 转发给「AI 后端」，`next.config.ts` 里没有这样的配置；`NEXT_PUBLIC_API_BASE_URL` 留空时请求接不到后端 | P2（还没排） | ⬜ 要做 |
| 08 | `scripts/contract-check.mjs:8` 只和 `dexter-full`、`dexter-go`、`dexter-python` 比较，不包括同样持有契约副本的 `dexter-vite`（2026-11-27 五份的 shasum 一致） | P2（还没排） | ⬜ 要做 |
| 10 | AI 助手启动 `next dev` 会往 `AGENTS.md` 末尾追加一段 Next 的说明（2026-11-27 实测）。在 `next.config.ts` 设 `agentRules: false`，还是把这一段提交进去，待定。见 [dev/01-本地开发](../dev/01-本地开发.md#出了问题) | P2（还没排） | ⬜ 要做 |
| 11 | 没有被使用的代码：翻译表的内容（智能体、对话、工具调用等）和现有页面对不上，没有组件读；`src/core/utils/`、`src/lib/utils/`、`src/lib/ime.ts`、`src/core/notification/`、`src/core/config/`、`src/store/useIsAuthenticated.ts` 没有被任何文件 import，`useGlobalShortcuts` 没有被调用，`NEXT_PUBLIC_STATIC_WEBSITE_ONLY` 读了没用。留作脚手架的备用件还是删掉，待定 | P2（还没排） | ⬜ 要做 |
| 12 | 根目录 `README.md` 的「Makefile 命令」列了 `make help`、`make init`、`make clean`、`make clean-cache`，`Makefile` 里没有这些目标 | P2（还没排） | ⬜ 要做 |

## 搁置

每一项写清：什么问题、什么时候必须回来处理、为什么现在可以不管、真要做有哪些选项。

| 编号 | 问题 | 什么时候必须回来处理 | 状态 |
| --- | --- | --- | --- |
