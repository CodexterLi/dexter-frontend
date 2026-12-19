"use client";

import { useI18n } from "@/core/i18n/client";

/** Static home-page text, translated on the client so the page shell stays static. */
export function HomeText({
  kind,
  className,
}: {
  kind: "subtitle" | "databaseChecking";
  className?: string;
}) {
  const { t } = useI18n();
  return <p className={className}>{t.home[kind]}</p>;
}
