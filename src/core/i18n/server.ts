import { cookies, headers } from "next/headers";

import { DEFAULT_LOCALE, LOCALE_COOKIE, resolveLocale, type Locale } from "./config";
import { MESSAGES, type Messages } from "./messages";

/**
 * The request's locale: the cookie set by the language switch, else the first
 * supported entry of Accept-Language, else the default. Reading cookies and
 * headers makes the caller dynamic, so call it inside a <Suspense> boundary.
 */
export async function getLocale(): Promise<Locale> {
  const fromCookie = resolveLocale((await cookies()).get(LOCALE_COOKIE)?.value);
  if (fromCookie) {
    return fromCookie;
  }
  const acceptLanguage = (await headers()).get("accept-language") ?? "";
  for (const entry of acceptLanguage.split(",")) {
    const locale = resolveLocale(entry.split(";")[0]);
    if (locale) {
      return locale;
    }
  }
  return DEFAULT_LOCALE;
}

/** The request's locale together with its messages, for server components. */
export async function getMessages(): Promise<{ locale: Locale; t: Messages }> {
  const locale = await getLocale();
  return { locale, t: MESSAGES[locale] };
}
