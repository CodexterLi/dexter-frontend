export const LOCALES = ["en-US", "zh-CN"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en-US";

/** Cookie that remembers the locale the user picked; the server reads it too. */
export const LOCALE_COOKIE = "locale";

export const LOCALE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

/**
 * Maps a language tag (a cookie value, `navigator.language`, one entry of
 * Accept-Language) to a supported locale: an exact match first, then any
 * locale of the same language ("zh-TW" → "zh-CN"). Returns undefined when
 * nothing matches, so callers can try the next source.
 */
export function resolveLocale(tag: string | null | undefined): Locale | undefined {
  const wanted = tag?.trim().toLowerCase();
  if (!wanted) {
    return undefined;
  }
  const exact = LOCALES.find((locale) => locale.toLowerCase() === wanted);
  if (exact) {
    return exact;
  }
  const language = wanted.split("-")[0];
  return LOCALES.find((locale) => locale.toLowerCase().split("-")[0] === language);
}

/** Fills `{name}` placeholders in a message. */
export function formatMessage(
  message: string,
  values: Record<string, string | number>,
): string {
  return message.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    name in values ? String(values[name]) : placeholder,
  );
}
