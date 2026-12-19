"use client"

import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"
import { useSyncExternalStore } from "react"

import { useI18n } from "@/core/i18n/client"

const emptySubscribe = () => () => {}

/**
 * Switches between the light and dark theme.
 */
export function ThemeToggle() {
  const { t } = useI18n()
  // Use resolvedTheme: with defaultTheme="system", theme is "system" and comparing it would make the first click do nothing
  const { resolvedTheme, setTheme } = useTheme()
  // Render a placeholder until mounted to avoid a hydration mismatch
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
      aria-label={t.controls.toggleTheme}
    >
      {resolvedTheme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  )
}
