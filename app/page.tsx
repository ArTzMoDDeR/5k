"use client"

import { useState, useEffect } from "react"
import { Gamepad2, BookOpen, Settings } from "lucide-react"
import GameTab from "@/components/game-tab"
import RulesTab from "@/components/rules-tab"
import SettingsTab from "@/components/settings-tab"

type Tab = "game" | "rules" | "settings"
type Language = "fr" | "en"

interface AppSettings {
  language: Language
  isDark: boolean
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<Tab>("game")
  const [settings, setSettings] = useState<AppSettings>({
    language: "fr",
    isDark: true,
  })

  const [activeGame, setActiveGame] = useState<{
    playerNames: string[]
    gameState?: any
  } | null>(null)

  // Load settings from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem("5k-settings")
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings))
    }
  }, [])

  // Save settings to localStorage
  const updateSettings = (newSettings: Partial<AppSettings>) => {
    const updatedSettings = { ...settings, ...newSettings }
    setSettings(updatedSettings)
    localStorage.setItem("5k-settings", JSON.stringify(updatedSettings))
  }

  const translations = {
    fr: {
      game: "Jeu",
      rules: "Règles",
      settings: "Paramètres",
    },
    en: {
      game: "Game",
      rules: "Rules",
      settings: "Settings",
    },
  }

  const t = translations[settings.language]

  const tabs = [
    { id: "game" as Tab, icon: Gamepad2, label: t.game },
    { id: "rules" as Tab, icon: BookOpen, label: t.rules },
    { id: "settings" as Tab, icon: Settings, label: t.settings },
  ]

  return (
    <div className={`min-h-screen ${settings.isDark ? "bg-slate-900" : "bg-emerald-50"}`}>
      {/* Main content */}
      <div className="pb-20">
        {activeTab === "game" && (
          <GameTab
            settings={settings}
            activeGame={activeGame}
            onGameStart={setActiveGame}
            onGameEnd={() => setActiveGame(null)}
          />
        )}
        {activeTab === "rules" && <RulesTab settings={settings} />}
        {activeTab === "settings" && <SettingsTab settings={settings} onUpdateSettings={updateSettings} />}
      </div>

      {/* Bottom navigation - REFAITE DE ZÉRO */}
      <div
        className={`fixed bottom-0 left-0 right-0 ${settings.isDark ? "bg-slate-800 border-slate-700" : "bg-white border-emerald-200"} border-t backdrop-blur-sm`}
      >
        <div className="px-4 py-3">
          <div className="grid grid-cols-3 gap-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2 px-4 rounded-2xl transition-all duration-300 ${
                  activeTab === tab.id
                    ? "text-emerald-500"
                    : settings.isDark
                      ? "text-slate-400 hover:text-white hover:bg-slate-700"
                      : "text-slate-600 hover:text-slate-900 hover:bg-emerald-50"
                }`}
              >
                <tab.icon className="w-6 h-6" />
                <span className="text-xs font-medium">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
