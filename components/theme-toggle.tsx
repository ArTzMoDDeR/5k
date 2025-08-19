"use client"

import { useState, useEffect } from "react"
import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ThemeToggleProps {
  onThemeChange: (isDark: boolean) => void
}

export default function ThemeToggle({ onThemeChange }: ThemeToggleProps) {
  const [isDark, setIsDark] = useState(true)

  useEffect(() => {
    onThemeChange(isDark)
  }, [isDark, onThemeChange])

  const toggleTheme = () => {
    setIsDark(!isDark)
  }

  return (
    <Button
      onClick={toggleTheme}
      variant="outline"
      size="sm"
      className={`relative overflow-hidden transition-all duration-300 ${
        isDark
          ? "bg-slate-800 border-slate-600 text-yellow-400 hover:bg-slate-700"
          : "bg-white border-slate-300 text-slate-600 hover:bg-slate-50"
      }`}
    >
      <div className="relative z-10 flex items-center gap-2">
        {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        {isDark ? "Jour" : "Nuit"}
      </div>
    </Button>
  )
}
