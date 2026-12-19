"use client"

import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"
import { useSyncExternalStore } from "react"

const emptySubscribe = () => () => {}

/**
 * 主题切换按钮
 */
export function ThemeToggle() {
  // 用 resolvedTheme：defaultTheme="system" 时 theme 是 "system"，按它判断会让第一次点击无效
  const { resolvedTheme, setTheme } = useTheme()
  // 避免 hydration 不匹配
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  if (!mounted) {
    return (
      <button className="w-9 h-9 flex items-center justify-center rounded-full">
        <Sun size={18} />
      </button>
    )
  }

  return (
    <button
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted transition-colors"
      aria-label="切换主题"
    >
      {resolvedTheme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  )
}
