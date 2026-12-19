import type { Locale } from "../config";

import { enUS, type Messages } from "./en-US";
import { zhCN } from "./zh-CN";

export type { Messages };

export const MESSAGES: Record<Locale, Messages> = {
  "en-US": enUS,
  "zh-CN": zhCN,
};
