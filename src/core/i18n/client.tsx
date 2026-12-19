"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE_SECONDS,
  resolveLocale,
  type Locale,
} from "./config";
import { MESSAGES, type Messages } from "./messages";

interface I18nValue {
  locale: Locale;
  t: Messages;
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18nValue | null>(null);

function readLocaleCookie(): string | undefined {
  const prefix = `${LOCALE_COOKIE}=`;
  const entry = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  if (!entry) {
    return undefined;
  }
  try {
    return decodeURIComponent(entry.slice(prefix.length));
  } catch {
    // Not percent-encoded by us (e.g. another app on a parent domain): ignore it.
    return undefined;
  }
}

/** The first browser language we support, in the user's order of preference. */
function readBrowserLocale(): Locale | undefined {
  const tags = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of tags) {
    const locale = resolveLocale(tag);
    if (locale) {
      return locale;
    }
  }
  return undefined;
}

// The locale lives outside React: the cookie when the user picked one, else the
// browser language. Components read it through useSyncExternalStore.
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getClientLocale(): Locale {
  return resolveLocale(readLocaleCookie()) ?? readBrowserLocale() ?? DEFAULT_LOCALE;
}

function getServerLocale(): Locale {
  return DEFAULT_LOCALE;
}

/**
 * Provides the UI locale on the client. The static shell renders with the
 * default locale; once hydrated, the saved choice (cookie) or the browser
 * language takes over. Switching writes the cookie and refreshes the route, so
 * server components, which read the same cookie, render in the new locale too.
 */
export function I18nProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const locale = useSyncExternalStore(subscribe, getClientLocale, getServerLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback(
    (next: Locale) => {
      document.cookie = `${LOCALE_COOKIE}=${encodeURIComponent(next)}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
      for (const listener of listeners) {
        listener();
      }
      router.refresh();
    },
    [router],
  );

  const value = useMemo(
    () => ({ locale, t: MESSAGES[locale], setLocale }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** The current locale, its messages and a setter; use inside <I18nProvider>. */
export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) {
    throw new Error("useI18n must be used inside <I18nProvider>");
  }
  return value;
}
