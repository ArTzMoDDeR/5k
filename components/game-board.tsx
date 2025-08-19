"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Trophy,
  Plus,
  X,
  Trash2,
  Crown,
  Medal,
  Award,
  BarChart3,
  Flame,
  Skull,
  TrendingUp,
  Zap,
  Users,
  Play,
} from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import Image from "next/image"

interface ScoreLine {
  score: number
  crosses: number
}

interface Player {
  name: string
  lines: ScoreLine[]
  totalScore: number
}

interface Notification {
  id: string
  message: string
  type: "conflict" | "info"
}

interface GameEvent {
  type: "score_added" | "conflict" | "cross_added" | "line_removed"
  playerName: string
  victimName?: string
  score?: number
  timestamp: number
}

interface ScoreHistory {
  playerName: string
  score: number
  timestamp: number
}

interface GameBoardProps {
  playerNames: string[]
  onReset: () => void
  settings: AppSettings
  language: "fr" | "en"
}

interface AppSettings {
  language: "fr" | "en"
  isDark: boolean
}

export default function GameBoard({ playerNames, onReset, settings }: GameBoardProps) {
  const [players, setPlayers] = useState<Player[]>([])
  const [selectedPlayer, setSelectedPlayer] = useState<number | null>(null)
  const [newScore, setNewScore] = useState("")
  const [winner, setWinner] = useState<number | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [swipeStates, setSwipeStates] = useState<{
    [key: string]: { startX: number; currentX: number; swiping: boolean }
  }>({})
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [gameEvents, setGameEvents] = useState<GameEvent[]>([])
  const [scoreHistory, setScoreHistory] = useState<ScoreHistory[]>([])
  const [showStory, setShowStory] = useState(false)
  const [currentSlide, setCurrentSlide] = useState(0)
  const [gameStartTime] = useState(Date.now())

  // Swipe states for story navigation
  const [storySwipe, setStorySwipe] = useState({
    startX: 0,
    currentX: 0,
    swiping: false,
  })

  const translations = {
    fr: {
      scoreErased: "Score {score} effacé",
      lineRemoved: "Ligne {score} supprimée",
      addPoints: "Ajouter points",
      addCross: "Une croix",
      howManyPoints: "Combien de points ?",
      add: "Ajouter",
      cancel: "Annuler",
      swipeToDelete: "← Glissez vers la gauche pour supprimer",
      swipeToNavigate: "← Glissez pour naviguer →",
    },
    en: {
      scoreErased: "Score {score} erased",
      lineRemoved: "Line {score} removed",
      addPoints: "Add points",
      addCross: "Add cross",
      howManyPoints: "How many points?",
      add: "Add",
      cancel: "Cancel",
      swipeToDelete: "← Swipe left to delete",
      swipeToNavigate: "← Swipe to navigate →",
    },
  }

  const t = translations[settings.language]

  // Initialize players
  useEffect(() => {
    const initialPlayers: Player[] = playerNames.map((name) => ({
      name,
      lines: [],
      totalScore: 0,
    }))
    setPlayers(initialPlayers)

    // Initialize score history with 0 for all players
    const initialHistory: ScoreHistory[] = playerNames.map((name) => ({
      playerName: name,
      score: 0,
      timestamp: Date.now(),
    }))
    setScoreHistory(initialHistory)
  }, [playerNames])

  const addGameEvent = (event: Omit<GameEvent, "timestamp">) => {
    setGameEvents((prev) => [...prev, { ...event, timestamp: Date.now() }])
  }

  const addScoreToHistory = (playerName: string, score: number) => {
    setScoreHistory((prev) => [
      ...prev,
      {
        playerName,
        score,
        timestamp: Date.now(),
      },
    ])
  }

  const addScore = (playerIndex: number, points: number) => {
    setPlayers((prevPlayers) => {
      const newPlayers = [...prevPlayers]
      const player = newPlayers[playerIndex]

      // Calculate new total score
      const newTotalScore = player.totalScore + points

      // Add to score history
      addScoreToHistory(player.name, newTotalScore)

      // Add game event
      addGameEvent({
        type: "score_added",
        playerName: player.name,
        score: newTotalScore,
      })

      // Check if player wins
      if (newTotalScore === 5000) {
        setWinner(playerIndex)
        setTimeout(() => setShowStory(true), 1000)
      }

      // Check if any other player has this exact score
      const conflictingPlayerIndex = newPlayers.findIndex(
        (p, i) => i !== playerIndex && p.lines.some((line) => line.score === newTotalScore),
      )

      if (conflictingPlayerIndex !== -1) {
        // Show trash talk notification
        const victimName = newPlayers[conflictingPlayerIndex].name
        const attackerName = player.name
        showNotification(getTrashTalkMessage(attackerName, victimName, newTotalScore))

        // Add conflict event
        addGameEvent({
          type: "conflict",
          playerName: attackerName,
          victimName: victimName,
          score: newTotalScore,
        })

        // Remove the conflicting line from the other player
        const conflictingPlayer = newPlayers[conflictingPlayerIndex]
        conflictingPlayer.lines = conflictingPlayer.lines.filter((line) => line.score !== newTotalScore)
        // Recalculate total score for conflicting player
        const newVictimScore =
          conflictingPlayer.lines.length > 0 ? Math.max(...conflictingPlayer.lines.map((line) => line.score)) : 0
        conflictingPlayer.totalScore = newVictimScore

        // Add victim's new score to history
        addScoreToHistory(victimName, newVictimScore)
      }

      // Add new line to current player
      player.lines.push({ score: newTotalScore, crosses: 0 })
      player.totalScore = newTotalScore

      return newPlayers
    })
  }

  const addCross = (playerIndex: number, lineIndex: number) => {
    setPlayers((prevPlayers) => {
      const newPlayers = [...prevPlayers]
      const player = newPlayers[playerIndex]
      const line = player.lines[lineIndex]

      line.crosses += 1

      addGameEvent({
        type: "cross_added",
        playerName: player.name,
        score: line.score,
      })

      // If 3 crosses, remove the line
      if (line.crosses >= 3) {
        player.lines.splice(lineIndex, 1)
        // Recalculate total score
        const newScore = player.lines.length > 0 ? Math.max(...player.lines.map((line) => line.score)) : 0
        player.totalScore = newScore

        // Add to score history
        addScoreToHistory(player.name, newScore)

        addGameEvent({
          type: "line_removed",
          playerName: player.name,
          score: line.score,
        })
      }

      return newPlayers
    })
  }

  const removeLine = (playerIndex: number, lineIndex: number) => {
    setPlayers((prevPlayers) => {
      const newPlayers = [...prevPlayers]
      const player = newPlayers[playerIndex]
      const removedScore = player.lines[lineIndex].score

      player.lines.splice(lineIndex, 1)
      // Recalculate total score
      const newScore = player.lines.length > 0 ? Math.max(...player.lines.map((line) => line.score)) : 0
      player.totalScore = newScore

      // Add to score history
      addScoreToHistory(player.name, newScore)

      addGameEvent({
        type: "line_removed",
        playerName: player.name,
        score: removedScore,
      })

      return newPlayers
    })
  }

  const addZeroScore = (playerIndex: number) => {
    if (players[playerIndex].lines.length > 0) {
      const lastLineIndex = players[playerIndex].lines.length - 1
      addCross(playerIndex, lastLineIndex)
    }
  }

  const handleAddScore = () => {
    if (selectedPlayer !== null && newScore && !isNaN(Number(newScore))) {
      const points = Number(newScore)
      if (points > 0) {
        addScore(selectedPlayer, points)
        setNewScore("")
        setSelectedPlayer(null)
        setIsDialogOpen(false)
      }
    }
  }

  const handleTouchStart = (e: React.TouchEvent, playerIndex: number, lineIndex: number) => {
    const key = `${playerIndex}-${lineIndex}`
    const touch = e.touches[0]
    setSwipeStates((prev) => ({
      ...prev,
      [key]: {
        startX: touch.clientX,
        currentX: touch.clientX,
        swiping: true,
      },
    }))
  }

  const handleTouchMove = (e: React.TouchEvent, playerIndex: number, lineIndex: number) => {
    const key = `${playerIndex}-${lineIndex}`
    const touch = e.touches[0]
    const swipeState = swipeStates[key]

    if (swipeState?.swiping) {
      setSwipeStates((prev) => ({
        ...prev,
        [key]: {
          ...swipeState,
          currentX: touch.clientX,
        },
      }))
    }
  }

  const handleTouchEnd = (playerIndex: number, lineIndex: number) => {
    const key = `${playerIndex}-${lineIndex}`
    const swipeState = swipeStates[key]

    if (swipeState?.swiping) {
      const deltaX = swipeState.currentX - swipeState.startX

      // If swiped left more than 100px, remove the line
      if (deltaX < -100) {
        removeLine(playerIndex, lineIndex)
      }

      // Reset swipe state
      setSwipeStates((prev) => {
        const newState = { ...prev }
        delete newState[key]
        return newState
      })
    }
  }

  // Story swipe handlers
  const handleStoryTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0]
    setStorySwipe({
      startX: touch.clientX,
      currentX: touch.clientX,
      swiping: true,
    })
  }

  const handleStoryTouchMove = (e: React.TouchEvent) => {
    if (storySwipe.swiping) {
      const touch = e.touches[0]
      setStorySwipe((prev) => ({
        ...prev,
        currentX: touch.clientX,
      }))
    }
  }

  const handleStoryTouchEnd = () => {
    if (storySwipe.swiping) {
      const deltaX = storySwipe.currentX - storySwipe.startX

      // Swipe right (previous slide)
      if (deltaX > 100 && currentSlide > 0) {
        setCurrentSlide((prev) => prev - 1)
      }
      // Swipe left (next slide)
      else if (deltaX < -100 && currentSlide < 6) {
        setCurrentSlide((prev) => prev + 1)
      }

      // Reset swipe state
      setStorySwipe({
        startX: 0,
        currentX: 0,
        swiping: false,
      })
    }
  }

  const getSwipeTransform = (playerIndex: number, lineIndex: number) => {
    const key = `${playerIndex}-${lineIndex}`
    const swipeState = swipeStates[key]

    if (swipeState?.swiping) {
      const deltaX = Math.min(0, swipeState.currentX - swipeState.startX)
      return `translateX(${Math.max(deltaX, -150)}px)`
    }
    return "translateX(0px)"
  }

  const getSwipeOpacity = (playerIndex: number, lineIndex: number) => {
    const key = `${playerIndex}-${lineIndex}`
    const swipeState = swipeStates[key]

    if (swipeState?.swiping) {
      const deltaX = Math.min(0, swipeState.currentX - swipeState.startX)
      return Math.max(0.3, 1 - Math.abs(deltaX) / 150)
    }
    return 1
  }

  const getPlayerColor = (index: number) => {
    const colors = [
      { bg: "bg-red-500", text: "text-red-500", border: "border-red-500", hex: "#ef4444" },
      { bg: "bg-blue-500", text: "text-blue-500", border: "border-blue-500", hex: "#3b82f6" },
      { bg: "bg-emerald-500", text: "text-emerald-500", border: "border-emerald-500", hex: "#10b981" },
      { bg: "bg-yellow-500", text: "text-yellow-500", border: "border-yellow-500", hex: "#eab308" },
      { bg: "bg-purple-500", text: "text-purple-500", border: "border-purple-500", hex: "#a855f7" },
      { bg: "bg-pink-500", text: "text-pink-500", border: "border-pink-500", hex: "#ec4899" },
      { bg: "bg-indigo-500", text: "text-indigo-500", border: "border-indigo-500", hex: "#6366f1" },
      { bg: "bg-teal-500", text: "text-teal-500", border: "border-teal-500", hex: "#14b8a6" },
    ]
    return colors[index % colors.length]
  }

  const getTrashTalkMessage = (attackerName: string, victimName: string, score: number) => {
    const messages = [
      `${attackerName} a effacé le score ${score} de ${victimName} ce gros fumier ! 🔥`,
      `${victimName} s'est fait niquer son score de ${score} par ${attackerName} ! 💀`,
      `RIP ${victimName} et son misérable ${score}, ${attackerName} l'a atomisé ! ⚡`,
      `${attackerName} vient de détruire ${victimName} et son pathétique ${score} ! 🗡️`,
      `Adieu ${score} de ${victimName}, ${attackerName} t'a envoyé aux oubliettes ! 👻`,
      `${victimName} pleure son ${score} effacé par ${attackerName} le sauvage ! 😭`,
      `${attackerName} a massacré le ${score} de ${victimName} sans pitié ! 🩸`,
      `${victimName} et son ${score} ont été pulvérisés par ${attackerName} ! 💥`,
      `${attackerName} a démoli ${victimName} comme un château de cartes (${score}) ! 🏰`,
      `${victimName} a pris une branlée monumentale de ${attackerName} sur son ${score} ! 🥊`,
      `${victimName} a été roulé dessus par ${attackerName}, bye bye ${score} ! 🚗`,
      `${attackerName} a carbonisé le score de ${victimName} ! Ça sent le cramé ! 🔥`,
      `${victimName} a mordu la poussière avec son score, merci ${attackerName} ! ⚰️`,
      `${attackerName} a fait exploser ${victimName} et son ridicule score ! 🧨`,
      `${victimName} s'est fait laminer par ${attackerName}, RIP score ! 🪦`,
      `${attackerName} a torché ${victimName} et son score de merde ! 🧻`,
      `${victimName} a pris une dérouillée sur son score par ${attackerName} ! 🔨`,
      `${attackerName} a écrabouillouillé ${victimName} comme un moustique (score) ! 🦟`,
      `${victimName} s'est fait défoncer par ${attackerName}, adios score ! 👋`,
      `${attackerName} a rayé ${victimName} de la carte avec son score ! 🗺️`,
      `${victimName} a été vaporisé par ${attackerName}, score en fumée ! 💨`,
      `${attackerName} a mis une raclée à ${victimName} et son score ! 🥄`,
      `${victimName} s'est fait atomisé par ${attackerName}, score désintégré ! ⚛️`,
      `${attackerName} a balayé ${victimName} et son score d'un revers de main ! 🧹`,
      `${victimName} a été liquidé par ${attackerName}, score évaporé ! 💧`,
      `${attackerName} a éclaté ${victimName} comme une piñata (score) ! 🎉`,
      `${victimName} a été déchiquetter par ${attackerName}, score en miettes ! ✂️`,
      `${attackerName} a anéanti ${victimName} et son score de pacotille ! 🗑️`,
      `${victimName} a été exterminé par ${attackerName}, score rayé ! ❌`,
    ]
    return messages[Math.floor(Math.random() * messages.length)]
  }

  const showNotification = (message: string, type: "conflict" | "info" = "conflict") => {
    const id = Date.now().toString()
    const notification: Notification = { id, message, type }

    setNotifications((prev) => [...prev, notification])

    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id))
    }, 4000)
  }

  const getGameStats = () => {
    const conflicts = gameEvents.filter((e) => e.type === "conflict")
    const totalScores = players.reduce((sum, p) => sum + p.totalScore, 0)
    const avgScore = Math.round(totalScores / players.length)
    const maxScore = Math.max(...players.map((p) => p.totalScore))
    const totalLines = players.reduce((sum, p) => sum + p.lines.length, 0)
    const gameTime = Math.round((Date.now() - gameStartTime) / 1000 / 60) // minutes
    const totalMoves = gameEvents.filter((e) => e.type === "score_added").length
    const crossesAdded = gameEvents.filter((e) => e.type === "cross_added").length
    const linesRemoved = gameEvents.filter((e) => e.type === "line_removed").length

    const mostAggressive = conflicts.reduce(
      (acc, conflict) => {
        acc[conflict.playerName] = (acc[conflict.playerName] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    const mostVictimized = conflicts.reduce(
      (acc, conflict) => {
        if (conflict.victimName) {
          acc[conflict.victimName] = (acc[conflict.victimName] || 0) + 1
        }
        return acc
      },
      {} as Record<string, number>,
    )

    const aggressivePlayer = Object.entries(mostAggressive).sort(([, a], [, b]) => b - a)[0]
    const victimPlayer = Object.entries(mostVictimized).sort(([, a], [, b]) => b - a)[0]

    // Most active player (most moves)
    const playerMoves = gameEvents
      .filter((e) => e.type === "score_added")
      .reduce(
        (acc, event) => {
          acc[event.playerName] = (acc[event.playerName] || 0) + 1
          return acc
        },
        {} as Record<string, number>,
      )
    const mostActivePlayer = Object.entries(playerMoves).sort(([, a], [, b]) => b - a)[0]

    return {
      conflicts: conflicts.length,
      avgScore,
      maxScore,
      totalLines,
      gameTime,
      totalMoves,
      crossesAdded,
      linesRemoved,
      aggressivePlayer: aggressivePlayer?.[0],
      aggressiveCount: aggressivePlayer?.[1] || 0,
      victimPlayer: victimPlayer?.[0],
      victimCount: victimPlayer?.[1] || 0,
      mostActivePlayer: mostActivePlayer?.[0],
      mostActiveMoves: mostActivePlayer?.[1] || 0,
    }
  }

  const renderScoreChart = () => {
    // Group score history by timestamp intervals to create chart points
    const chartData: { [key: string]: number }[] = []
    const playerScores: { [key: string]: number } = {}

    // Initialize all players with 0
    playerNames.forEach((name) => {
      playerScores[name] = 0
    })

    // Sort score history by timestamp
    const sortedHistory = [...scoreHistory].sort((a, b) => a.timestamp - b.timestamp)

    // Create data points
    chartData.push({ ...playerScores })

    sortedHistory.forEach((entry) => {
      playerScores[entry.playerName] = entry.score
      chartData.push({ ...playerScores })
    })

    const chartHeight = 300
    const chartWidth = Math.min(window.innerWidth - 40, 500) // Plus large

    return (
      <div className="w-full h-full flex flex-col items-center justify-center">
        <div className="text-center mb-8">
          <TrendingUp className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
          <h3 className="text-white font-bold text-3xl">Évolution des Scores</h3>
        </div>
        <div className="relative overflow-x-auto w-full">
          <svg width={chartWidth} height={chartHeight} className="mx-auto">
            {/* Y-axis scale */}
            {[0, 1000, 2000, 3000, 4000, 5000].map((score) => (
              <g key={score}>
                <line
                  x1={0}
                  y1={chartHeight - (score / 5000) * chartHeight}
                  x2={chartWidth}
                  y2={chartHeight - (score / 5000) * chartHeight}
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth={1}
                  strokeDasharray={score === 5000 ? "5,5" : "none"}
                />
                <text
                  x={-10}
                  y={chartHeight - (score / 5000) * chartHeight + 4}
                  fill="rgba(255,255,255,0.6)"
                  fontSize="12"
                  textAnchor="end"
                >
                  {score}
                </text>
              </g>
            ))}

            {/* Player lines */}
            {playerNames.map((playerName, playerIndex) => {
              const playerColor = getPlayerColor(playerIndex)
              const points = chartData.map((data, index) => ({
                x: (index / Math.max(chartData.length - 1, 1)) * chartWidth,
                y: chartHeight - (data[playerName] / 5000) * chartHeight,
                score: data[playerName],
              }))

              const pathData = points
                .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
                .join(" ")

              return (
                <g key={playerName}>
                  <path
                    d={pathData}
                    fill="none"
                    stroke={playerColor.hex}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              )
            })}
          </svg>

          {/* Legend */}
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            {playerNames.map((playerName, playerIndex) => {
              const playerColor = getPlayerColor(playerIndex)
              const finalScore = players.find((p) => p.name === playerName)?.totalScore || 0
              return (
                <div key={playerName} className="flex items-center gap-2 bg-white/10 rounded-full px-4 py-2">
                  <div className={`w-4 h-4 rounded-full ${playerColor.bg}`} />
                  <span className="text-white text-lg font-medium">{playerName}</span>
                  <span className="text-emerald-400 font-bold text-lg">{finalScore}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  const renderStorySlide = () => {
    const stats = getGameStats()
    const finalRanking = [...players].sort((a, b) => b.totalScore - a.totalScore)

    switch (currentSlide) {
      case 0:
        return (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-8">
            <div className="text-8xl animate-bounce">🎮</div>
            <div className="space-y-4">
              <h1 className="text-4xl font-bold text-white">RÉCAP DE LA PARTIE</h1>
              <p className="text-xl text-emerald-300">Comment ça s'est passé...</p>
            </div>
            <div className="w-20 h-1 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full animate-pulse" />
          </div>
        )

      case 1:
        return (
          <div className="flex flex-col items-center justify-center h-full py-8">
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">📊</div>
              <h2 className="text-3xl font-bold text-white">STATISTIQUES</h2>
            </div>
            <div className="grid grid-cols-2 gap-6 max-w-md">
              <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-6 text-center">
                <div className="text-3xl font-bold text-emerald-400 mb-2">{stats.conflicts}</div>
                <div className="text-lg text-gray-300">Conflits</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-6 text-center">
                <div className="text-3xl font-bold text-blue-400 mb-2">{stats.gameTime}min</div>
                <div className="text-lg text-gray-300">Durée</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-6 text-center">
                <div className="text-3xl font-bold text-yellow-400 mb-2">{stats.totalMoves}</div>
                <div className="text-lg text-gray-300">Coups</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-6 text-center">
                <div className="text-3xl font-bold text-purple-400 mb-2">{stats.avgScore}</div>
                <div className="text-lg text-gray-300">Moyenne</div>
              </div>
            </div>
          </div>
        )

      case 2:
        return <div className="flex flex-col items-center justify-center h-full">{renderScoreChart()}</div>

      case 3:
        return (
          <div className="flex flex-col items-center justify-center h-full py-8">
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">🏆</div>
              <h2 className="text-3xl font-bold text-white">PODIUM FINAL</h2>
            </div>
            <div className="w-full max-w-md space-y-4 overflow-y-auto">
              {finalRanking.slice(0, 6).map((player, index) => {
                const icons = ["🥇", "🥈", "🥉", "4️⃣", "5️⃣", "6️⃣"]
                const colors = [
                  "text-yellow-400",
                  "text-gray-300",
                  "text-orange-400",
                  "text-blue-400",
                  "text-purple-400",
                  "text-pink-400",
                ]
                const bgColors = [
                  "bg-gradient-to-r from-yellow-500/20 to-yellow-600/20",
                  "bg-gradient-to-r from-gray-400/20 to-gray-500/20",
                  "bg-gradient-to-r from-orange-500/20 to-orange-600/20",
                  "bg-white/10",
                  "bg-white/10",
                  "bg-white/10",
                ]
                return (
                  <div
                    key={player.name}
                    className={`${bgColors[index]} backdrop-blur-sm rounded-3xl p-4 flex items-center justify-between`}
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-3xl">{icons[index]}</span>
                      <div>
                        <span className={`font-bold text-xl ${colors[index] || "text-white"}`}>{player.name}</span>
                        <div className="text-sm text-gray-300">{player.lines.length} lignes</div>
                      </div>
                    </div>
                    <span className="text-2xl font-bold text-white">{player.totalScore}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )

      case 4:
        return (
          <div className="flex flex-col items-center justify-center h-full py-8">
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">🔥</div>
              <h2 className="text-3xl font-bold text-white">AWARDS SPÉCIAUX</h2>
            </div>
            <div className="w-full max-w-md space-y-6">
              {stats.aggressivePlayer && (
                <div className="bg-red-500/20 backdrop-blur-sm rounded-3xl p-6">
                  <div className="flex items-center gap-6">
                    <Flame className="w-12 h-12 text-red-400" />
                    <div>
                      <div className="font-bold text-red-400 text-xl">PLUS AGRESSIF</div>
                      <div className="text-white text-2xl font-bold">{stats.aggressivePlayer}</div>
                      <div className="text-lg text-gray-300">{stats.aggressiveCount} conflits causés</div>
                    </div>
                  </div>
                </div>
              )}
              {stats.victimPlayer && (
                <div className="bg-blue-500/20 backdrop-blur-sm rounded-3xl p-6">
                  <div className="flex items-center gap-6">
                    <Skull className="w-12 h-12 text-blue-400" />
                    <div>
                      <div className="font-bold text-blue-400 text-xl">PLUS VICTIME</div>
                      <div className="text-white text-2xl font-bold">{stats.victimPlayer}</div>
                      <div className="text-lg text-gray-300">{stats.victimCount} scores effacés</div>
                    </div>
                  </div>
                </div>
              )}
              {stats.mostActivePlayer && (
                <div className="bg-emerald-500/20 backdrop-blur-sm rounded-3xl p-6">
                  <div className="flex items-center gap-6">
                    <Zap className="w-12 h-12 text-emerald-400" />
                    <div>
                      <div className="font-bold text-emerald-400 text-xl">PLUS ACTIF</div>
                      <div className="text-white text-2xl font-bold">{stats.mostActivePlayer}</div>
                      <div className="text-lg text-gray-300">{stats.mostActiveMoves} coups joués</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )

      case 5:
        return (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-8">
            <div className="text-8xl mb-6">👑</div>
            <div className="bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 backdrop-blur-sm rounded-3xl p-8 w-full max-w-md">
              <Crown className="w-20 h-20 text-yellow-400 mx-auto mb-6" />
              <div className="text-4xl font-bold text-yellow-400 mb-4">{players[winner!]?.name}</div>
              <div className="text-2xl text-white mb-6">5000 points</div>
              <div className="text-lg text-gray-300 mb-6">Premier à atteindre l'objectif !</div>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-emerald-400">{players[winner!]?.lines.length}</div>
                  <div className="text-sm text-gray-400">Lignes</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-400">{stats.gameTime}</div>
                  <div className="text-sm text-gray-400">Minutes</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-400">
                    {
                      gameEvents.filter((e) => e.playerName === players[winner!]?.name && e.type === "score_added")
                        .length
                    }
                  </div>
                  <div className="text-sm text-gray-400">Coups</div>
                </div>
              </div>
            </div>
          </div>
        )

      case 6:
        return (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-8 px-6">
            <div className="text-8xl animate-pulse mb-6">🎉</div>
            <div className="space-y-6">
              <h1 className="text-4xl font-bold text-white">GG À TOUS !</h1>
              <p className="text-xl text-emerald-300">Partie terminée</p>
              <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-6">
                <div className="flex items-center justify-center gap-4 mb-4">
                  <Users className="w-8 h-8 text-emerald-400" />
                  <span className="text-xl font-semibold text-white">Merci d'avoir joué !</span>
                </div>
                <div className="text-lg text-gray-400">
                  {stats.gameTime} min • {stats.totalMoves} coups • {stats.conflicts} conflits
                </div>
              </div>
            </div>
            <div className="w-full max-w-sm">
              <Button
                onClick={() => {
                  setShowStory(false)
                  setCurrentSlide(0)
                  onReset()
                }}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white py-4 rounded-3xl font-bold text-lg shadow-lg"
              >
                <Play className="w-6 h-6 mr-3" />
                Nouvelle partie
              </Button>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  if (winner !== null) {
    if (showStory) {
      return (
        <div
          className="fixed inset-0 w-screen h-screen bg-gradient-to-br from-slate-900 via-emerald-900 to-teal-900 flex flex-col z-50"
          onTouchStart={handleStoryTouchStart}
          onTouchMove={handleStoryTouchMove}
          onTouchEnd={handleStoryTouchEnd}
        >
          {/* Background effects */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {Array.from({ length: 20 }).map((_, i) => (
              <div
                key={i}
                className="absolute animate-float opacity-30"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 3}s`,
                  animationDuration: `${3 + Math.random() * 2}s`,
                }}
              >
                {["✨", "🎯", "🎲", "⚡", "🔥", "💎", "🌟", "🏆"][Math.floor(Math.random() * 8)]}
              </div>
            ))}
          </div>

          {/* Content - FULL SCREEN SANS BORDER */}
          <div className="flex-1 flex flex-col p-6 relative z-10 min-h-0">
            <div className="flex-1 min-h-0 flex flex-col">{renderStorySlide()}</div>

            {/* Navigation - INDICATEURS SEULEMENT */}
            <div className="flex items-center justify-center mt-6 px-4">
              <div className="flex gap-3">
                {Array.from({ length: 7 }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentSlide(i)}
                    className={`h-3 rounded-full transition-all duration-300 ${
                      i === currentSlide ? "bg-emerald-400 w-8 shadow-lg" : "bg-white/40 w-3"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Swipe instruction */}
            <div className="text-center mt-4">
              <p className="text-white/60 text-sm font-medium">{t.swipeToNavigate}</p>
            </div>
          </div>
        </div>
      )
    }

    // Create final ranking
    const finalRanking = [...players]
      .sort((a, b) => b.totalScore - a.totalScore)
      .map((player, index) => ({
        ...player,
        rank: index + 1,
        isWinner: players.indexOf(player) === winner,
      }))

    const getRankIcon = (rank: number) => {
      switch (rank) {
        case 1:
          return <Crown className="w-6 h-6 text-yellow-500" />
        case 2:
          return <Medal className="w-6 h-6 text-gray-400" />
        case 3:
          return <Award className="w-6 h-6 text-orange-600" />
        default:
          return (
            <span className="w-6 h-6 flex items-center justify-center text-lg font-bold text-gray-500">#{rank}</span>
          )
      }
    }

    const getRankBg = (rank: number) => {
      switch (rank) {
        case 1:
          return "bg-gradient-to-r from-yellow-400 to-yellow-600"
        case 2:
          return "bg-gradient-to-r from-gray-300 to-gray-500"
        case 3:
          return "bg-gradient-to-r from-orange-400 to-orange-600"
        default:
          return settings.isDark ? "bg-slate-700" : "bg-gray-200"
      }
    }

    return (
      <div
        className={`min-h-screen ${settings.isDark ? "bg-slate-900" : "bg-emerald-50"} flex flex-col relative overflow-hidden pb-24`}
      >
        {/* Animated background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 25 }).map((_, i) => (
            <div
              key={i}
              className="absolute animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            >
              {Math.random() > 0.5 ? "🎉" : "🏆"}
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col justify-center items-center p-6 relative z-10">
          <div className="w-full max-w-lg space-y-8">
            {/* Winner announcement */}
            <div className="text-center space-y-6">
              <div className="text-8xl animate-bounce">🏆</div>
              <div className="space-y-3">
                <h1 className={`text-4xl font-bold ${settings.isDark ? "text-white" : "text-slate-900"} animate-pulse`}>
                  VICTOIRE !
                </h1>
                <p className={`text-2xl font-bold ${settings.isDark ? "text-emerald-400" : "text-emerald-600"}`}>
                  {players[winner].name}
                </p>
                <Badge className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white text-xl px-6 py-3 font-bold animate-pulse rounded-2xl shadow-lg shadow-emerald-500/25">
                  5000 points
                </Badge>
              </div>
            </div>

            {/* Final ranking */}
            <div
              className={`${settings.isDark ? "bg-slate-800 border-slate-700" : "bg-white border-emerald-200"} border-2 rounded-3xl p-6 shadow-2xl backdrop-blur-sm`}
            >
              <h2
                className={`text-xl font-bold ${settings.isDark ? "text-white" : "text-slate-900"} mb-6 flex items-center justify-center gap-3`}
              >
                <Trophy className="w-6 h-6 text-emerald-500" />
                Classement Final
              </h2>
              <div className="space-y-3">
                {finalRanking.map((player, index) => {
                  const playerColor = getPlayerColor(players.indexOf(players.find((p) => p.name === player.name)!))
                  return (
                    <div
                      key={player.name}
                      className={`flex items-center justify-between p-4 rounded-2xl ${getRankBg(player.rank)} ${
                        player.isWinner ? "ring-4 ring-emerald-400 animate-pulse" : ""
                      } shadow-lg`}
                    >
                      <div className="flex items-center gap-4">
                        {getRankIcon(player.rank)}
                        <div className={`w-4 h-4 rounded-full ${playerColor.bg} shadow-lg`} />
                        <span
                          className={`font-semibold ${player.rank <= 3 ? "text-white" : settings.isDark ? "text-white" : "text-slate-900"}`}
                        >
                          {player.name}
                        </span>
                      </div>
                      <div className="text-right">
                        <div
                          className={`font-bold text-lg ${player.rank <= 3 ? "text-white" : settings.isDark ? "text-white" : "text-slate-900"}`}
                        >
                          {player.totalScore}
                        </div>
                        <div
                          className={`text-xs ${player.rank <= 3 ? "text-white/80" : settings.isDark ? "text-slate-400" : "text-slate-600"}`}
                        >
                          {player.lines.length} lignes
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Tap to continue */}
            <div className="text-center">
              <button
                onClick={() => setShowStory(true)}
                className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white px-8 py-4 font-bold text-lg rounded-3xl transform hover:scale-105 transition-all duration-300 shadow-lg shadow-emerald-500/25"
              >
                <BarChart3 className="w-6 h-6 mr-3 inline" />
                Voir le récap complet
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen ${settings.isDark ? "bg-slate-900" : "bg-emerald-50"} relative pb-24`}>
      {/* Notifications */}
      <div className="fixed top-20 left-4 right-4 z-50 space-y-2">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`${
              settings.isDark ? "bg-slate-800 border-slate-700" : "bg-white border-emerald-200"
            } border-2 rounded-2xl p-4 shadow-xl animate-slide-in-top backdrop-blur-sm`}
          >
            <p className={`font-semibold ${settings.isDark ? "text-white" : "text-slate-900"} text-sm`}>
              {notification.message}
            </p>
          </div>
        ))}
      </div>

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

      {/* Players */}
      <div className="p-4 space-y-4 max-w-lg mx-auto">
        {players.map((player, playerIndex) => {
          const playerColor = getPlayerColor(playerIndex)
          return (
            <div
              key={playerIndex}
              className={`${settings.isDark ? "bg-slate-800 border-slate-700" : "bg-white border-emerald-200"} border-2 rounded-3xl shadow-xl backdrop-blur-sm overflow-hidden`}
            >
              {/* Player Header */}
              <div className="p-6 pb-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-full ${playerColor.bg} flex items-center justify-center shadow-lg`}
                    >
                      <span className="text-white font-bold text-lg">{player.name[0]}</span>
                    </div>
                    <div>
                      <h3 className={`font-bold text-xl ${settings.isDark ? "text-white" : "text-slate-900"}`}>
                        {player.name}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-semibold ${playerColor.text}`}>{player.totalScore} / 5000</span>
                      </div>
                    </div>
                  </div>
                  <Badge
                    variant="secondary"
                    className={`${playerColor.bg} text-white font-bold px-4 py-2 text-2xl rounded-2xl shadow-lg`}
                  >
                    {player.totalScore}
                  </Badge>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div
                    className={`w-full ${settings.isDark ? "bg-slate-700" : "bg-gray-200"} rounded-full h-3 shadow-inner`}
                  >
                    <div
                      className={`h-3 rounded-full ${playerColor.bg} transition-all duration-700 shadow-lg`}
                      style={{ width: `${Math.min((player.totalScore / 5000) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Score Lines */}
              {player.lines.length > 0 && (
                <div className="px-6 pb-4">
                  <div className="space-y-2">
                    {player.lines.map((line, lineIndex) => (
                      <div
                        key={lineIndex}
                        className={`relative ${settings.isDark ? "bg-slate-700" : "bg-emerald-50"} rounded-2xl overflow-hidden shadow-lg`}
                        onTouchStart={(e) => handleTouchStart(e, playerIndex, lineIndex)}
                        onTouchMove={(e) => handleTouchMove(e, playerIndex, lineIndex)}
                        onTouchEnd={() => handleTouchEnd(playerIndex, lineIndex)}
                      >
                        {/* Delete background */}
                        <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-pink-500 flex items-center justify-start pl-6">
                          <Trash2 className="w-5 h-5 text-white" />
                          <span className="text-white font-semibold ml-3">Supprimer</span>
                        </div>

                        {/* Score line content */}
                        <div
                          className={`relative ${settings.isDark ? "bg-slate-700" : "bg-emerald-50"} p-4 flex justify-between items-center transition-transform duration-200 backdrop-blur-sm`}
                          style={{
                            transform: getSwipeTransform(playerIndex, lineIndex),
                            opacity: getSwipeOpacity(playerIndex, lineIndex),
                          }}
                        >
                          <span
                            className={`font-mono text-xl font-bold ${settings.isDark ? "text-white" : "text-slate-900"}`}
                          >
                            {line.score}
                          </span>
                          <div className="flex items-center gap-2">
                            {Array.from({ length: line.crosses }).map((_, i) => (
                              <div
                                key={i}
                                className="bg-gradient-to-r from-red-500 to-pink-500 rounded-full p-1.5 shadow-lg"
                              >
                                <X className="w-3 h-3 text-white" />
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Swipe instruction */}
                  <p
                    className={`text-xs ${settings.isDark ? "text-slate-400" : "text-slate-500"} text-center mt-3 font-medium`}
                  >
                    {t.swipeToDelete}
                  </p>
                </div>
              )}

              {/* Action buttons */}
              <div className="p-6 pt-2">
                <div className="flex gap-3">
                  <Dialog open={isDialogOpen && selectedPlayer === playerIndex} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        className={`flex-1 h-12 ${playerColor.bg} hover:opacity-90 text-white font-semibold rounded-2xl shadow-lg transition-all duration-300 transform hover:scale-105`}
                        onClick={() => {
                          setSelectedPlayer(playerIndex)
                          setIsDialogOpen(true)
                        }}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        {t.addPoints}
                      </Button>
                    </DialogTrigger>
                    <DialogContent
                      className={`${settings.isDark ? "bg-slate-800 border-slate-700" : "bg-white border-emerald-200"} rounded-3xl border-2 shadow-2xl`}
                      style={{
                        position: "fixed",
                        top: "20%",
                        left: "50%",
                        transform: "translateX(-50%)",
                        width: "90%",
                        maxWidth: "400px",
                      }}
                    >
                      <DialogHeader>
                        <DialogTitle
                          className={`${settings.isDark ? "text-white" : "text-slate-900"} text-xl font-bold`}
                        >
                          {player.name} - {t.addPoints}
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-6">
                        <Input
                          type="number"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          placeholder={t.howManyPoints}
                          value={newScore}
                          onChange={(e) => setNewScore(e.target.value)}
                          className={`h-16 text-center text-2xl font-bold rounded-2xl transition-all duration-300 ${
                            settings.isDark
                              ? "bg-slate-700 border-slate-600 text-white placeholder-slate-400 focus:border-emerald-500"
                              : "bg-emerald-50 border-emerald-200 text-slate-900 placeholder-slate-500 focus:border-emerald-500"
                          }`}
                          autoFocus
                        />
                        <div className="flex gap-4">
                          <Button
                            onClick={handleAddScore}
                            className="flex-1 h-14 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold rounded-2xl shadow-lg shadow-emerald-500/25 transition-all duration-300"
                          >
                            {t.add}
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setNewScore("")
                              setSelectedPlayer(null)
                              setIsDialogOpen(false)
                            }}
                            className={`h-14 px-8 rounded-2xl font-semibold transition-all duration-300 ${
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

                  <Button
                    onClick={() => addZeroScore(playerIndex)}
                    disabled={player.lines.length === 0}
                    className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-semibold h-12 px-6 rounded-2xl disabled:opacity-50 shadow-lg shadow-red-500/25 transition-all duration-300 transform hover:scale-105"
                  >
                    <X className="w-4 h-4 mr-2" />
                    {t.addCross}
                  </Button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
