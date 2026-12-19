"use client";

import { useI18n } from "@/core/i18n/hooks";

export function LanguageToggle() {
  const { locale, changeLocale } = useI18n();

  const toggleLanguage = () => {
    changeLocale(locale === "en-US" ? "zh-CN" : "en-US");
  };

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center justify-center w-10 h-10 rounded-full bg-surface-light dark:bg-surface-dark hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
      aria-label="Toggle language"
    >
      <span className="text-xs font-semibold text-foreground">
        {locale === "en-US" ? "EN" : "中"}
      </span>
    </button>
  );
}
