"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import {
  Trophy,
  X,
  Target,
  Zap,
  Users,
  Crown,
  AlertTriangle,
  ChevronRight,
  Dice5,
  Lock,
  Unlock,
  RotateCcw,
  CheckCircle,
} from "lucide-react"
import Image from "next/image"

interface AppSettings {
  language: "fr" | "en"
  isDark: boolean
}

interface RulesTabProps {
  settings: AppSettings
}

export default function RulesTab({ settings }: RulesTabProps) {
  const [activeRule, setActiveRule] = useState<number | null>(null)

  const translations = {
    fr: {
      title: "Règles du 5K",
      subtitle: "Tout ce qu'il faut savoir pour jouer",
      clickToExpand: "Cliquez pour en savoir plus",

      // Prison system
      prison: "Système de Prison",
      prisonDesc:
        "Tous les joueurs commencent 'en prison' à 0 points. Pour sortir de prison et commencer à marquer, il faut réaliser minimum 850 points en un seul lancer.",
      prisonShort: "Minimum 850 points pour sortir de prison",
      prisonReminder: "Minimum 850 points en un lancer pour sortir de prison et commencer à marquer !",

      // Turn validation
      turnValidation: "Validation des Tours",
      turnValidationDesc:
        "À chaque lancé, le joueur DOIT mettre au minimum 1 dé de côté avant de continuer ou de s'arrêter. Si tous les 5 dés sont utilisés, le joueur DOIT relancer pour valider, sinon le tour donne 0 point.",
      turnValidationShort: "1 dé minimum de côté + relance obligatoire si 5 dés utilisés",

      // Basic scoring
      basicScoring: "Points de Base",
      basicScoringDesc:
        "Les dés 5 valent 50 points chacun. Les dés 1 (As) valent 100 points chacun. Ces points peuvent être combinés.",
      basicScoringShort: "⚀ = 100pts, ⚄ = 50pts",

      // Straights
      straights: "Suites",
      straightsDesc:
        "Une suite complète en un seul lancé vaut 1000 points : (1,2,3,4,5) ou (2,3,4,5,6). Très rare mais très rentable !",
      straightsShort: "Suite complète = 1000pts",

      // Triples
      triples: "Triples",
      triplesDesc:
        "Trois dés identiques rapportent des points spéciaux : Triple 1 = 1000pts, Triple 2 = 200pts, Triple 3 = 300pts, Triple 4 = 400pts, Triple 5 = 500pts, Triple 6 = 600pts.",
      triplesShort: "3 dés identiques = points spéciaux",

      // Quadruples
      quadruples: "Quadruples",
      quadruplesDesc:
        "Quatre dés identiques valent le double des triples : Quadruple 1 = 4000pts (!), Quadruple 2 = 400pts, Quadruple 3 = 600pts, etc.",
      quadruplesShort: "4 dés identiques = double des triples",

      // Victory conditions
      victory: "Conditions de Victoire",
      victoryDesc:
        "Premier à 5000 points exactement. ATTENTION : Un quintuple de 1 (5 dés montrant 1) fait gagner la partie instantanément !",
      victoryShort: "5000pts ou quintuple de 1",

      // Conflicts
      conflicts: "Conflits",
      conflictsDesc:
        "Si deux joueurs atteignent le même score, seul le score le plus ANCIEN est supprimé. Le joueur qui vient d'arriver à ce score le garde !",
      conflictsShort: "Même score = suppression du plus ancien",

      // Crosses
      crosses: "Système de Croix",
      crossesDesc:
        "Quand un joueur fait 0 point à son tour, il gagne une croix sur sa dernière ligne. 3 croix = la ligne est supprimée.",
      crossesShort: "3 croix = ligne supprimée",

      tips: "Conseils Stratégiques",
      tip1: "Sortez de prison dès que possible avec 850+ points",
      tip2: "Surveillez les scores adverses - arriver sur un score existant l'efface !",
      tip3: "Si vous utilisez les 5 dés, vous DEVEZ relancer",
      tip4: "Les suites et multiples peuvent changer la donne",

      scoringTable: "Tableau des Points",
    },
    en: {
      title: "5K Rules",
      subtitle: "Everything you need to know to play",
      clickToExpand: "Click to learn more",

      prison: "Prison System",
      prisonDesc:
        "All players start 'in prison' at 0 points. To get out of prison and start scoring, you need at least 850 points in a single roll.",
      prisonShort: "Minimum 850 points to get out of prison",
      prisonReminder: "Minimum 850 points in one roll to get out of prison and start scoring!",

      turnValidation: "Turn Validation",
      turnValidationDesc:
        "On each roll, the player MUST set aside at least 1 die before continuing or stopping. If all 5 dice are used, the player MUST re-roll to validate, otherwise the turn scores 0 points.",
      turnValidationShort: "1 die minimum aside + mandatory re-roll if 5 dice used",

      basicScoring: "Basic Scoring",
      basicScoringDesc:
        "Dice showing 5 are worth 50 points each. Dice showing 1 (Aces) are worth 100 points each. These can be combined.",
      basicScoringShort: "⚀ = 100pts, ⚄ = 50pts",

      straights: "Straights",
      straightsDesc:
        "A complete straight in one roll is worth 1000 points: (1,2,3,4,5) or (2,3,4,5,6). Very rare but very profitable!",
      straightsShort: "Complete straight = 1000pts",

      triples: "Triples",
      triplesDesc:
        "Three identical dice give special points: Triple 1 = 1000pts, Triple 2 = 200pts, Triple 3 = 300pts, Triple 4 = 400pts, Triple 5 = 500pts, Triple 6 = 600pts.",
      triplesShort: "3 identical dice = special points",

      quadruples: "Quadruples",
      quadruplesDesc:
        "Four identical dice are worth double the triples: Quadruple 1 = 4000pts (!), Quadruple 2 = 400pts, Quadruple 3 = 600pts, etc.",
      quadruplesShort: "4 identical dice = double triples",

      victory: "Victory Conditions",
      victoryDesc:
        "First to exactly 5000 points. WARNING: A quintuple of 1s (5 dice showing 1) wins the game instantly!",
      victoryShort: "5000pts or quintuple 1s",

      conflicts: "Conflicts",
      conflictsDesc:
        "If two players reach the same score, only the OLDEST score is deleted. The player who just reached that score keeps it!",
      conflictsShort: "Same score = oldest one deleted",

      crosses: "Cross System",
      crossesDesc:
        "When a player scores 0 points on their turn, they get a cross on their last line. 3 crosses = line deleted.",
      crossesShort: "3 crosses = line deleted",

      tips: "Strategic Tips",
      tip1: "Get out of prison ASAP with 850+ points",
      tip2: "Watch opponents' scores - reaching an existing score erases it!",
      tip3: "If you use all 5 dice, you MUST re-roll",
      tip4: "Straights and multiples can change everything",

      scoringTable: "Scoring Table",
    },
  }

  const t = translations[settings.language]

  const rules = [
    {
      icon: Lock,
      title: t.prison,
      description: t.prisonDesc,
      shortDesc: t.prisonShort,
      color: "text-orange-500",
      bgColor: "bg-orange-500/20",
      borderColor: "border-orange-500/30",
    },
    {
      icon: CheckCircle,
      title: t.turnValidation,
      description: t.turnValidationDesc,
      shortDesc: t.turnValidationShort,
      color: "text-indigo-500",
      bgColor: "bg-indigo-500/20",
      borderColor: "border-indigo-500/30",
    },
    {
      icon: Dice5,
      title: t.basicScoring,
      description: t.basicScoringDesc,
      shortDesc: t.basicScoringShort,
      color: "text-blue-500",
      bgColor: "bg-blue-500/20",
      borderColor: "border-blue-500/30",
    },
    {
      icon: RotateCcw,
      title: t.straights,
      description: t.straightsDesc,
      shortDesc: t.straightsShort,
      color: "text-cyan-500",
      bgColor: "bg-cyan-500/20",
      borderColor: "border-cyan-500/30",
    },
    {
      icon: Target,
      title: t.triples,
      description: t.triplesDesc,
      shortDesc: t.triplesShort,
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/20",
      borderColor: "border-emerald-500/30",
    },
    {
      icon: Zap,
      title: t.quadruples,
      description: t.quadruplesDesc,
      shortDesc: t.quadruplesShort,
      color: "text-purple-500",
      bgColor: "bg-purple-500/20",
      borderColor: "border-purple-500/30",
    },
    {
      icon: Crown,
      title: t.victory,
      description: t.victoryDesc,
      shortDesc: t.victoryShort,
      color: "text-yellow-500",
      bgColor: "bg-yellow-500/20",
      borderColor: "border-yellow-500/30",
    },
    {
      icon: AlertTriangle,
      title: t.conflicts,
      description: t.conflictsDesc,
      shortDesc: t.conflictsShort,
      color: "text-red-500",
      bgColor: "bg-red-500/20",
      borderColor: "border-red-500/30",
    },
    {
      icon: X,
      title: t.crosses,
      description: t.crossesDesc,
      shortDesc: t.crossesShort,
      color: "text-pink-500",
      bgColor: "bg-pink-500/20",
      borderColor: "border-pink-500/30",
    },
  ]

  const scoringData = [
    {
      category: "Base",
      items: [
        { dice: "⚀", name: "As (1)", points: "100", color: "text-blue-400" },
        { dice: "⚄", name: "Cinq (5)", points: "50", color: "text-blue-400" },
      ],
    },
    {
      category: "Suites",
      items: [
        { dice: "⚀⚁⚂⚃⚄", name: "Suite 1-5", points: "1000", color: "text-cyan-400" },
        { dice: "⚁⚂⚃⚄⚅", name: "Suite 2-6", points: "1000", color: "text-cyan-400" },
      ],
    },
    {
      category: "Triples",
      items: [
        { dice: "⚀⚀⚀", name: "Triple 1", points: "1000", color: "text-emerald-400" },
        { dice: "⚁⚁⚁", name: "Triple 2", points: "200", color: "text-emerald-400" },
        { dice: "⚂⚂⚂", name: "Triple 3", points: "300", color: "text-emerald-400" },
        { dice: "⚃⚃⚃", name: "Triple 4", points: "400", color: "text-emerald-400" },
        { dice: "⚄⚄⚄", name: "Triple 5", points: "500", color: "text-emerald-400" },
        { dice: "⚅⚅⚅", name: "Triple 6", points: "600", color: "text-emerald-400" },
      ],
    },
    {
      category: "Quadruples",
      items: [
        { dice: "⚀⚀⚀⚀", name: "Quadruple 1", points: "4000", color: "text-purple-400" },
        { dice: "⚁⚁⚁⚁", name: "Quadruple 2", points: "400", color: "text-purple-400" },
        { dice: "⚂⚂⚂⚂", name: "Quadruple 3", points: "600", color: "text-purple-400" },
        { dice: "⚃⚃⚃⚃", name: "Quadruple 4", points: "800", color: "text-purple-400" },
        { dice: "⚄⚄⚄⚄", name: "Quadruple 5", points: "1000", color: "text-purple-400" },
        { dice: "⚅⚅⚅⚅", name: "Quadruple 6", points: "1200", color: "text-purple-400" },
      ],
    },
    {
      category: "Spécial",
      items: [{ dice: "⚀⚀⚀⚀⚀", name: "Quintuple 1", points: "VICTOIRE", color: "text-yellow-400" }],
    },
  ]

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
          <div className="text-6xl mb-4">🎲</div>
          <h2 className={`text-2xl font-bold ${settings.isDark ? "text-white" : "text-slate-900"}`}>{t.title}</h2>
          <p className={`text-lg ${settings.isDark ? "text-slate-400" : "text-slate-600"}`}>{t.subtitle}</p>
        </div>

        {/* Scoring table */}
        <Card
          className={`${settings.isDark ? "bg-slate-800 border-slate-700" : "bg-white border-emerald-200"} shadow-xl rounded-3xl border-2`}
        >
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/30">
                <Trophy className="w-6 h-6 text-emerald-500" />
              </div>
              <h3 className={`font-bold text-xl ${settings.isDark ? "text-white" : "text-slate-900"}`}>
                {t.scoringTable}
              </h3>
            </div>

            <div className="space-y-4">
              {scoringData.map((category, categoryIndex) => (
                <div key={categoryIndex}>
                  <h4
                    className={`font-semibold text-sm mb-2 ${settings.isDark ? "text-slate-400" : "text-slate-600"} uppercase tracking-wide`}
                  >
                    {category.category}
                  </h4>
                  <div className="grid grid-cols-1 gap-2">
                    {category.items.map((item, index) => (
                      <div
                        key={index}
                        className={`flex items-center justify-between p-3 rounded-xl ${settings.isDark ? "bg-slate-700/50" : "bg-emerald-50/50"} border ${settings.isDark ? "border-slate-600" : "border-emerald-200"}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl font-mono">{item.dice}</span>
                          <span
                            className={`font-medium text-sm ${settings.isDark ? "text-slate-300" : "text-slate-700"}`}
                          >
                            {item.name}
                          </span>
                        </div>
                        <span className={`font-bold ${item.color}`}>
                          {item.points === "VICTOIRE" ? "🏆 " + item.points : item.points + " pts"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Prison reminder */}
            <div className={`mt-6 p-4 rounded-2xl bg-orange-500/20 border border-orange-500/30`}>
              <div className="flex items-center gap-3 mb-2">
                <Lock className="w-5 h-5 text-orange-500" />
                <span className="font-bold text-orange-500">
                  {settings.language === "fr" ? "RAPPEL PRISON" : "PRISON REMINDER"}
                </span>
              </div>
              <p className={`text-sm ${settings.isDark ? "text-slate-300" : "text-slate-700"}`}>{t.prisonReminder}</p>
            </div>
          </CardContent>
        </Card>

        {/* Rules cards */}
        <div className="space-y-4">
          {rules.map((rule, index) => (
            <Card
              key={index}
              className={`${settings.isDark ? "bg-slate-800 border-slate-700" : "bg-white border-emerald-200"} shadow-lg rounded-3xl border-2 cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-[1.02] ${
                activeRule === index ? "ring-2 ring-emerald-500 shadow-emerald-500/20" : ""
              }`}
              onClick={() => setActiveRule(activeRule === index ? null : index)}
            >
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className={`p-3 rounded-2xl ${rule.bgColor} border ${rule.borderColor}`}>
                    <rule.icon className={`w-6 h-6 ${rule.color}`} />
                  </div>
                  <div className="flex-1">
                    <h3 className={`font-bold text-lg ${settings.isDark ? "text-white" : "text-slate-900"} mb-1`}>
                      {rule.title}
                    </h3>
                    <p className={`text-sm ${settings.isDark ? "text-slate-400" : "text-slate-600"}`}>
                      {rule.shortDesc}
                    </p>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <ChevronRight
                      className={`w-5 h-5 ${settings.isDark ? "text-slate-400" : "text-slate-500"} transition-transform duration-300 ${
                        activeRule === index ? "rotate-90" : ""
                      }`}
                    />
                    <span className={`text-xs ${settings.isDark ? "text-slate-500" : "text-slate-400"} font-medium`}>
                      {activeRule === index ? "Moins" : "Plus"}
                    </span>
                  </div>
                </div>

                <div
                  className={`transition-all duration-300 overflow-hidden ${
                    activeRule === index ? "max-h-96 opacity-100 mb-4" : "max-h-0 opacity-0"
                  }`}
                >
                  <div
                    className={`p-4 rounded-2xl ${settings.isDark ? "bg-slate-700/50" : "bg-emerald-50/50"} border ${settings.isDark ? "border-slate-600" : "border-emerald-200"}`}
                  >
                    <p className={`text-lg ${settings.isDark ? "text-slate-300" : "text-slate-700"} leading-relaxed`}>
                      {rule.description}
                    </p>
                  </div>
                </div>

                {activeRule !== index && (
                  <div
                    className={`text-center pt-2 border-t ${settings.isDark ? "border-slate-700" : "border-emerald-200"}`}
                  >
                    <span
                      className={`text-xs ${settings.isDark ? "text-slate-500" : "text-slate-400"} font-medium flex items-center justify-center gap-2`}
                    >
                      <span>{t.clickToExpand}</span>
                      <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tips section */}
        <Card
          className={`${settings.isDark ? "bg-slate-800 border-slate-700" : "bg-white border-emerald-200"} shadow-xl rounded-3xl border-2`}
        >
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-2xl bg-indigo-500/20 border border-indigo-500/30">
                <Users className="w-6 h-6 text-indigo-500" />
              </div>
              <h3 className={`font-bold text-xl ${settings.isDark ? "text-white" : "text-slate-900"}`}>{t.tips}</h3>
            </div>

            <div className="space-y-4">
              {[t.tip1, t.tip2, t.tip3, t.tip4].map((tip, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-white text-sm font-bold">{index + 1}</span>
                  </div>
                  <p className={`${settings.isDark ? "text-slate-300" : "text-slate-700"} leading-relaxed`}>{tip}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Game flow visualization */}
        <Card
          className={`${settings.isDark ? "bg-slate-800 border-slate-700" : "bg-white border-emerald-200"} shadow-xl rounded-3xl border-2`}
        >
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-2xl bg-teal-500/20 border border-teal-500/30">
                <Unlock className="w-6 h-6 text-teal-500" />
              </div>
              <h3 className={`font-bold text-xl ${settings.isDark ? "text-white" : "text-slate-900"}`}>Déroulement</h3>
            </div>

            <div className="space-y-4">
              {[
                "🔒 Tous les joueurs commencent en prison (0 pts)",
                "🎲 Lancez les dés et calculez vos points",
                "✅ Mettez minimum 1 dé de côté à chaque lancé",
                "🔄 Si 5 dés utilisés = relance obligatoire",
                "🔓 Sortez de prison avec minimum 850 pts",
                "📝 Ajoutez le score à votre feuille",
                "⚡ Attention aux conflits avec les autres !",
                "❌ Gérez vos croix stratégiquement",
                "🏆 Premier à 5000 = Victoire !",
              ].map((step, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div
                    className={`w-8 h-8 rounded-full ${settings.isDark ? "bg-slate-700" : "bg-emerald-100"} flex items-center justify-center`}
                  >
                    <span className={`text-sm font-bold ${settings.isDark ? "text-white" : "text-emerald-700"}`}>
                      {index + 1}
                    </span>
                  </div>
                  <p className={`${settings.isDark ? "text-slate-300" : "text-slate-700"}`}>{step}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
