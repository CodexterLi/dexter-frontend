import { Suspense } from "react";

import { HomeText } from "@/app/home-text";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { formatMessage } from "@/core/i18n";
import { getMessages } from "@/core/i18n/server";
import { pingDatabase } from "@/server/example";

/** Template demo: a server component calls src/server directly (the SSR path); the client path is hooks/queries/use-example.ts */
async function DatabaseStatus() {
  const { t } = await getMessages();
  // Turn the outcome into data before building JSX (the react-hooks/error-boundaries lint rule forbids JSX inside try/catch)
  const status = await pingDatabase().then(
    (value) => ({ ok: true as const, value }),
    (error: Error) => ({ ok: false as const, message: error.message }),
  );
  return (
    <p className="text-muted-foreground text-xs tabular-nums">
      {status.ok
        ? formatMessage(t.home.databaseConnected, {
            version: status.value.version.split(" ").slice(0, 2).join(" "),
            now: status.value.now,
          })
        : formatMessage(t.home.databaseUnavailable, { message: status.message })}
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
      <h1 className="text-4xl font-bold tracking-tight">Dexter</h1>
      <HomeText kind="subtitle" className="text-muted-foreground max-w-md text-center text-sm" />
      <Suspense fallback={<HomeText kind="databaseChecking" className="text-muted-foreground text-xs" />}>
        <DatabaseStatus />
      </Suspense>
    </main>
  );
}
