"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Moon, Sun, Globe, Palette } from "lucide-react"
import Image from "next/image"

interface AppSettings {
  language: "fr" | "en"
  isDark: boolean
}

interface SettingsTabProps {
  settings: AppSettings
  onUpdateSettings: (settings: Partial<AppSettings>) => void
}

export default function SettingsTab({ settings, onUpdateSettings }: SettingsTabProps) {
  const translations = {
    fr: {
      title: "Paramètres",
      subtitle: "Personnalisez votre expérience de jeu",
      appearance: "Apparence",
      theme: "Thème",
      lightMode: "Mode Jour",
      darkMode: "Mode Nuit",
      language: "Langue",
      selectLanguage: "Sélectionnez votre langue",
      french: "Français",
      english: "English",
      about: "À propos",
      version: "Version 1.0.0",
      madeWith: "Fait avec ❤️ pour les amateurs de dés",
    },
    en: {
      title: "Settings",
      subtitle: "Customize your gaming experience",
      appearance: "Appearance",
      theme: "Theme",
      lightMode: "Light Mode",
      darkMode: "Dark Mode",
      language: "Language",
      selectLanguage: "Select your language",
      french: "Français",
      english: "English",
      about: "About",
      version: "Version 1.0.0",
      madeWith: "Made with ❤️ for dice game lovers",
    },
  }

  const t = translations[settings.language]

  return (
    <div className={`min-h-screen ${settings.isDark ? "bg-slate-900" : "bg-emerald-50"}`}>
      {/* Header */}
      <div
        className={`${settings.isDark ? "bg-slate-800" : "bg-white"} shadow-sm border-b ${settings.isDark ? "border-slate-700" : "border-emerald-200"}`}
      >
        <div className="flex items-center justify-center p-4">
          <div className="flex items-center gap-3">
            <Image src="/5k-logo.png" alt="5K" width={32} height={32} className="w-8 h-8" />
            <h1 className={`text-xl font-bold ${settings.isDark ? "text-white" : "text-slate-900"}`}>{t.title}</h1>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto p-6 space-y-6">
        {/* Hero section */}
        <div className="text-center space-y-4 py-6">
          <div className="text-6xl mb-4">⚙️</div>
          <h2 className={`text-2xl font-bold ${settings.isDark ? "text-white" : "text-slate-900"}`}>{t.title}</h2>
          <p className={`text-lg ${settings.isDark ? "text-slate-400" : "text-slate-600"}`}>{t.subtitle}</p>
        </div>

        {/* Appearance Settings */}
        <Card
          className={`${settings.isDark ? "bg-slate-800 border-slate-700" : "bg-white border-emerald-200"} shadow-xl rounded-3xl border-2`}
        >
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-2xl bg-purple-500/20 border border-purple-500/30">
                <Palette className="w-6 h-6 text-purple-500" />
              </div>
              <h3 className={`font-bold text-xl ${settings.isDark ? "text-white" : "text-slate-900"}`}>
                {t.appearance}
              </h3>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className={`font-semibold text-lg mb-4 ${settings.isDark ? "text-white" : "text-slate-900"}`}>
                  {t.theme}
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <Button
                    onClick={() => onUpdateSettings({ isDark: false })}
                    variant={!settings.isDark ? "default" : "outline"}
                    className={`h-16 rounded-2xl transition-all duration-300 ${
                      !settings.isDark
                        ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/25"
                        : settings.isDark
                          ? "bg-slate-700 hover:bg-slate-600 text-slate-300 border-slate-600"
                          : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
                    }`}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <Sun className="w-6 h-6" />
                      <span className="text-sm font-medium">{t.lightMode}</span>
                    </div>
                  </Button>

                  <Button
                    onClick={() => onUpdateSettings({ isDark: true })}
                    variant={settings.isDark ? "default" : "outline"}
                    className={`h-16 rounded-2xl transition-all duration-300 ${
                      settings.isDark
                        ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/25"
                        : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
                    }`}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <Moon className="w-6 h-6" />
                      <span className="text-sm font-medium">{t.darkMode}</span>
                    </div>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Language Settings */}
        <Card
          className={`${settings.isDark ? "bg-slate-800 border-slate-700" : "bg-white border-emerald-200"} shadow-xl rounded-3xl border-2`}
        >
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-2xl bg-blue-500/20 border border-blue-500/30">
                <Globe className="w-6 h-6 text-blue-500" />
              </div>
              <h3 className={`font-bold text-xl ${settings.isDark ? "text-white" : "text-slate-900"}`}>{t.language}</h3>
            </div>

            <div className="space-y-4">
              <p className={`${settings.isDark ? "text-slate-400" : "text-slate-600"}`}>{t.selectLanguage}</p>

              <div className="grid grid-cols-2 gap-4">
                <Button
                  onClick={() => onUpdateSettings({ language: "fr" })}
                  variant={settings.language === "fr" ? "default" : "outline"}
                  className={`h-16 rounded-2xl transition-all duration-300 ${
                    settings.language === "fr"
                      ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/25"
                      : settings.isDark
                        ? "bg-slate-700 hover:bg-slate-600 text-slate-300 border-slate-600"
                        : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
                  }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-2xl">🇫🇷</span>
                    <span className="text-sm font-medium">{t.french}</span>
                  </div>
                </Button>

                <Button
                  onClick={() => onUpdateSettings({ language: "en" })}
                  variant={settings.language === "en" ? "default" : "outline"}
                  className={`h-16 rounded-2xl transition-all duration-300 ${
                    settings.language === "en"
                      ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/25"
                      : settings.isDark
                        ? "bg-slate-700 hover:bg-slate-600 text-slate-300 border-slate-600"
                        : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
                  }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-2xl">🇺🇸</span>
                    <span className="text-sm font-medium">{t.english}</span>
                  </div>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* About Section */}
        <Card
          className={`${settings.isDark ? "bg-slate-800 border-slate-700" : "bg-white border-emerald-200"} shadow-xl rounded-3xl border-2`}
        >
          <CardContent className="p-6 text-center">
            <div className="space-y-4">
              <div className="text-4xl mb-4">🎲</div>
              <h3 className={`font-bold text-xl ${settings.isDark ? "text-white" : "text-slate-900"}`}>{t.about}</h3>
              <div className="space-y-2">
                <p className={`${settings.isDark ? "text-slate-400" : "text-slate-600"}`}>{t.version}</p>
                <p className={`${settings.isDark ? "text-slate-400" : "text-slate-600"}`}>{t.madeWith}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
