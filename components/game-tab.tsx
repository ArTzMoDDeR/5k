"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ArrowRight, Users, Plus, Check } from "lucide-react"
import GameBoard from "@/components/game-board"
import Image from "next/image"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface Player {
  id: string
  name: string
  avatar?: string
}

interface AppSettings {
  language: "fr" | "en"
  isDark: boolean
}

interface ActiveGame {
  playerNames: string[]
  gameState?: any
}

interface GameTabProps {
  settings: AppSettings
  activeGame?: ActiveGame | null
  onGameStart?: (game: ActiveGame) => void
  onGameEnd?: () => void
}

export default function GameTab({ settings, activeGame, onGameStart, onGameEnd }: GameTabProps) {
  const [step, setStep] = useState<"players" | "selection" | "game">("players")
  const [playerCount, setPlayerCount] = useState(2)
  const [availablePlayers, setAvailablePlayers] = useState<Player[]>([])
  const [selectedPlayers, setSelectedPlayers] = useState<Player[]>([])
  const [isAddPlayerOpen, setIsAddPlayerOpen] = useState(false)
  const [newPlayerName, setNewPlayerName] = useState("")

  const translations = {
    fr: {
      newGame: "Nouvelle Partie",
      howMany: "Combien êtes-vous ?",
      players: "Joueurs",
      continue: "Continuer",
      selectPlayers: "Sélectionnez vos joueurs",
      selected: "sélectionné(s)",
      addPlayer: "Ajouter un joueur",
      playerName: "Nom du joueur",
      add: "Ajouter",
      cancel: "Annuler",
      start: "Commencer !",
      back: "Retour",
    },
    en: {
      newGame: "New Game",
      howMany: "How many players?",
      players: "Players",
      continue: "Continue",
      selectPlayers: "Select your players",
      selected: "selected",
      addPlayer: "Add player",
      playerName: "Player name",
      add: "Add",
      cancel: "Cancel",
      start: "Start!",
      back: "Back",
    },
  }

  const t = translations[settings.language]

  // Check if there's an active game when component mounts
  useEffect(() => {
    if (activeGame) {
      setStep("game")
    }
  }, [activeGame])

  // Initialize default players
  useEffect(() => {
    const savedPlayers = localStorage.getItem("5k-players")
    if (savedPlayers) {
      setAvailablePlayers(JSON.parse(savedPlayers))
    } else {
      const defaultPlayers: Player[] = [
        { id: "1", name: "Eugène" },
        { id: "2", name: "Valentine" },
        { id: "3", name: "Mathieu" },
        { id: "4", name: "Robin" },
        { id: "5", name: "Thiloc" },
        { id: "6", name: "Gleos" },
        { id: "7", name: "Fanny" },
        { id: "8", name: "Fabien" },
        { id: "9", name: "Zouzou" },
        { id: "10", name: "Ilan" },
      ]
      setAvailablePlayers(defaultPlayers)
      localStorage.setItem("5k-players", JSON.stringify(defaultPlayers))
    }
  }, [])

  const startSelection = () => {
    setSelectedPlayers([])
    setStep("selection")
  }

  const togglePlayerSelection = (player: Player) => {
    if (selectedPlayers.find((p) => p.id === player.id)) {
      setSelectedPlayers(selectedPlayers.filter((p) => p.id !== player.id))
    } else if (selectedPlayers.length < playerCount) {
      setSelectedPlayers([...selectedPlayers, player])
    }
  }

  const addNewPlayer = () => {
    if (newPlayerName.trim()) {
      const newPlayer: Player = {
        id: Date.now().toString(),
        name: newPlayerName.trim(),
      }
      const updatedPlayers = [...availablePlayers, newPlayer]
      setAvailablePlayers(updatedPlayers)
      localStorage.setItem("5k-players", JSON.stringify(updatedPlayers))
      setNewPlayerName("")
      setIsAddPlayerOpen(false)
    }
  }

  const startGame = () => {
    const gameData = {
      playerNames: selectedPlayers.map((p) => p.name),
    }
    setStep("game")
    onGameStart?.(gameData)
  }

  const resetGame = () => {
    setStep("players")
    setPlayerCount(2)
    setSelectedPlayers([])
    onGameEnd?.()
  }

  const getPlayerColor = (index: number) => {
    const colors = [
      "bg-red-500",
      "bg-blue-500",
      "bg-emerald-500",
      "bg-yellow-500",
      "bg-purple-500",
      "bg-pink-500",
      "bg-indigo-500",
      "bg-teal-500",
    ]
    return colors[index % colors.length]
  }

  if (step === "game" || activeGame) {
    const playerNames = activeGame?.playerNames || selectedPlayers.map((p) => p.name)
    return <GameBoard playerNames={playerNames} onReset={resetGame} settings={settings} />
  }

  return (
    <div className={`min-h-screen ${settings.isDark ? "bg-slate-900" : "bg-emerald-50"}`}>
      {/* Header */}
      <div
        className={`${settings.isDark ? "bg-slate-800" : "bg-white"} shadow-sm border-b ${settings.isDark ? "border-slate-700" : "border-emerald-200"}`}
      >
        <div className="flex items-center justify-center p-4">
          <div className="flex items-center gap-3">
            <Image src="/5k-logo.png" alt="5K" width={32} height={32} className="w-8 h-8" />
            <h1 className={`text-xl font-bold ${settings.isDark ? "text-white" : "text-slate-900"}`}>5K Dés</h1>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto p-6">
        {step === "players" && (
          <div className="space-y-8 py-6">
            <div className="text-center space-y-3">
              <div className="text-5xl mb-4">🎲</div>
              <h2 className={`text-3xl font-bold ${settings.isDark ? "text-white" : "text-slate-900"}`}>{t.newGame}</h2>
              <p className={`text-lg ${settings.isDark ? "text-slate-400" : "text-slate-600"}`}>{t.howMany}</p>
            </div>

            <Card
              className={`${settings.isDark ? "bg-slate-800 border-slate-700" : "bg-white border-emerald-200"} shadow-xl rounded-3xl border-2`}
            >
              <CardContent className="p-8">
                <div className="flex items-center gap-3 mb-6">
                  <Users className="w-6 h-6 text-emerald-500" />
                  <span className={`font-semibold text-lg ${settings.isDark ? "text-white" : "text-slate-900"}`}>
                    {t.players}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-4 mb-8">
                  {[2, 3, 4, 5, 6, 7, 8].map((count) => (
                    <Button
                      key={count}
                      variant={playerCount === count ? "default" : "outline"}
                      className={`h-16 text-xl font-bold rounded-2xl transition-all duration-300 ${
                        playerCount === count
                          ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/25"
                          : settings.isDark
                            ? "bg-slate-700 hover:bg-slate-600 text-slate-300 border-slate-600"
                            : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
                      }`}
                      onClick={() => setPlayerCount(count)}
                    >
                      {count}
                    </Button>
                  ))}
                </div>

                <Button
                  onClick={startSelection}
                  className="w-full h-14 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-2xl shadow-lg shadow-emerald-500/25 transition-all duration-300"
                >
                  {t.continue}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {step === "selection" && (
          <div className="space-y-8 py-6">
            <div className="text-center space-y-3">
              <div className="text-5xl mb-4">👥</div>
              <h2 className={`text-3xl font-bold ${settings.isDark ? "text-white" : "text-slate-900"}`}>
                {t.selectPlayers}
              </h2>
              <p className={`text-lg ${settings.isDark ? "text-slate-400" : "text-slate-600"}`}>
                {selectedPlayers.length}/{playerCount} {t.selected}
              </p>
            </div>

            <Card
              className={`${settings.isDark ? "bg-slate-800 border-slate-700" : "bg-white border-emerald-200"} shadow-xl rounded-3xl border-2`}
            >
              <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {availablePlayers.map((player, index) => {
                    const isSelected = selectedPlayers.find((p) => p.id === player.id)
                    const canSelect = selectedPlayers.length < playerCount
                    return (
                      <button
                        key={player.id}
                        onClick={() => togglePlayerSelection(player)}
                        disabled={!isSelected && !canSelect}
                        className={`relative p-4 rounded-2xl border-2 transition-all duration-300 ${
                          isSelected
                            ? "bg-emerald-500 border-emerald-400 text-white shadow-lg shadow-emerald-500/25"
                            : canSelect
                              ? settings.isDark
                                ? "bg-slate-700 border-slate-600 text-white hover:bg-slate-600"
                                : "bg-emerald-50 border-emerald-200 text-slate-900 hover:bg-emerald-100"
                              : "opacity-50 cursor-not-allowed bg-slate-600 border-slate-500 text-slate-400"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 min-w-8 min-h-8 rounded-full ${getPlayerColor(index)} flex items-center justify-center shadow-lg flex-shrink-0`}
                          >
                            <span className="text-white font-bold text-sm">{player.name[0]}</span>
                          </div>
                          <span className="font-semibold">{player.name}</span>
                        </div>
                        {isSelected && (
                          <div className="absolute top-2 right-2">
                            <Check className="w-5 h-5 text-white" />
                          </div>
                        )}
                      </button>
                    )
                  })}
                </div>

                <Dialog open={isAddPlayerOpen} onOpenChange={setIsAddPlayerOpen}>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      className={`w-full h-14 rounded-2xl border-2 border-dashed transition-all duration-300 bg-transparent ${
                        settings.isDark
                          ? "border-slate-600 text-slate-400 hover:border-emerald-500 hover:text-emerald-400 hover:bg-emerald-500/10"
                          : "border-emerald-300 text-emerald-600 hover:border-emerald-500 hover:text-emerald-700 hover:bg-emerald-500/10"
                      }`}
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      {t.addPlayer}
                    </Button>
                  </DialogTrigger>
                  <DialogContent
                    className={`${settings.isDark ? "bg-slate-800 border-slate-700" : "bg-white border-emerald-200"} rounded-3xl border-2 shadow-2xl`}
                  >
                    <DialogHeader>
                      <DialogTitle className={`${settings.isDark ? "text-white" : "text-slate-900"} text-xl font-bold`}>
                        {t.addPlayer}
                      </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-6">
                      <Input
                        placeholder={t.playerName}
                        value={newPlayerName}
                        onChange={(e) => setNewPlayerName(e.target.value)}
                        className={`h-14 text-lg rounded-2xl transition-all duration-300 ${
                          settings.isDark
                            ? "bg-slate-700 border-slate-600 text-white placeholder-slate-400 focus:border-emerald-500"
                            : "bg-emerald-50 border-emerald-200 text-slate-900 placeholder-slate-500 focus:border-emerald-500"
                        }`}
                        autoFocus
                      />
                      <div className="flex gap-4">
                        <Button
                          onClick={addNewPlayer}
                          disabled={!newPlayerName.trim()}
                          className="flex-1 h-12 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-2xl shadow-lg shadow-emerald-500/25 transition-all duration-300"
                        >
                          {t.add}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setNewPlayerName("")
                            setIsAddPlayerOpen(false)
                          }}
                          className={`h-12 px-6 rounded-2xl font-semibold transition-all duration-300 ${
                            settings.isDark
                              ? "bg-slate-700 hover:bg-slate-600 text-slate-300 border-slate-600"
                              : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
                          }`}
                        >
                          {t.cancel}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>

                <div className="flex gap-4 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setStep("players")}
                    className={`flex-1 h-14 rounded-2xl font-semibold transition-all duration-300 ${
                      settings.isDark
                        ? "bg-slate-700 hover:bg-slate-600 text-slate-300 border-slate-600"
                        : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
                    }`}
                  >
                    {t.back}
                  </Button>
                  <Button
                    onClick={startGame}
                    disabled={selectedPlayers.length !== playerCount}
                    className="flex-1 h-14 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-2xl shadow-lg shadow-emerald-500/25 transition-all duration-300 disabled:opacity-50"
                  >
                    {t.start}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
