import type { Messages } from "./en-US";

export const zhCN: Messages = {
  home: {
    subtitle: "前端脚手架。登录和产品界面在这里搭建。",
    databaseChecking: "正在连接数据库…",
    databaseConnected: "数据库已连接 · {version} · {now}",
    databaseUnavailable: "数据库未连接：{message}（检查 .env 的 DATABASE_URL）",
  },
  controls: {
    switchLanguage: "切换语言",
    toggleTheme: "切换主题",
  },
};
