// Shared by server and client code. The locale helpers that need a runtime
// live in "./server" (cookies and headers) and "./client" (React context).
export {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE_SECONDS,
  formatMessage,
  resolveLocale,
  type Locale,
} from "./config";
export { MESSAGES, type Messages } from "./messages";
