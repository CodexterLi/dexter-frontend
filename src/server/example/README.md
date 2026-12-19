# example（模板域，删掉即可）

演示 `src/server/<domain>/` 的标准形状，没有业务含义。新建域时复制本目录并改名。

```
server/example/
  schema.ts     入参 zod schema + parse 函数（类型由 schema 推导）
  service.ts    业务逻辑 / 数据访问（import "server-only"）：greet 纯计算、pingDatabase 走 ../db
  actions.ts    "use server" 边界：校验 → service → ActionResult
  index.ts      服务端 barrel（仅 app/** 服务端组件与脚本使用）
```

客户端消费方式见 `src/hooks/queries/use-example.ts`。
