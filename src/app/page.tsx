import { Suspense } from "react";

import { LanguageToggle } from "@/components/ui/language-toggle";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { pingDatabase } from "@/server/example";

/** 模板演示：服务端组件直接调 src/server（SSR 路径）；客户端路径见 hooks/queries/use-example.ts */
async function DatabaseStatus() {
  // 先把结果收敛成数据，再构造 JSX（lint 规则 react-hooks/error-boundaries 不允许在 try/catch 里写 JSX）
  const status = await pingDatabase().then(
    (value) => ({ ok: true as const, value }),
    (error: Error) => ({ ok: false as const, message: error.message }),
  );
  return (
    <p className="text-muted-foreground text-xs tabular-nums">
      {status.ok
        ? `数据库已连接 · ${status.value.version.split(" ").slice(0, 2).join(" ")} · ${status.value.now}`
        : `数据库未连接：${status.message}（检查 .env 的 DATABASE_URL）`}
    </p>
  );
}

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
      <div className="absolute right-4 top-4 flex items-center gap-2">
        <LanguageToggle />
        <ThemeToggle />
      </div>
      <h1 className="text-4xl font-bold tracking-tight">Drexor</h1>
      <p className="text-muted-foreground max-w-md text-center text-sm">
        Frontend scaffold. Authentication and product UI to be built here.
      </p>
      <Suspense fallback={<p className="text-muted-foreground text-xs">连接数据库…</p>}>
        <DatabaseStatus />
      </Suspense>
    </main>
  );
}
