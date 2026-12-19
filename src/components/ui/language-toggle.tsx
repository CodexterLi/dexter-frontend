"use client";

import { useI18n } from "@/core/i18n/client";

export function LanguageToggle() {
  const { locale, t, setLocale } = useI18n();

  return (
    <button
      onClick={() => setLocale(locale === "en-US" ? "zh-CN" : "en-US")}
      className="flex items-center justify-center w-9 h-9 rounded-full hover:bg-muted transition-colors"
      aria-label={t.controls.switchLanguage}
    >
      <span className="text-xs font-semibold text-foreground">
        {locale === "en-US" ? "EN" : "中"}
      </span>
    </button>
  );
}
