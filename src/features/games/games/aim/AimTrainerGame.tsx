import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CalendarDays, Pause, Play, RotateCcw, Trophy } from 'lucide-react'
import { useTranslation } from '../../../../i18n'
import { getNickname } from '../../services/playerIdentity'
import { dailyLabel, dailySeed, mulberry32 } from '../../services/daily'
import LeaderboardModal from '../../components/LeaderboardModal'
import PauseOverlay from '../../components/PauseOverlay'
import GameOverModal from '../shared/GameOverModal'
import { useLocalBest } from '../shared/useLocalBest'
import { useScoreSubmit } from '../shared/useScoreSubmit'

const DURATION_S = 30
const BEST_KEY = 'games-hub.best.aim'

type Phase = 'ready' | 'playing' | 'over'

interface Target {
  x: number // percent
  y: number
  r: number // percent of width
}

export default function AimTrainerGame() {
  const { t } = useTranslation()

  const phaseRef = useRef<Phase>('ready')
  const dailyRef = useRef(false)
  const rngRef = useRef<() => number>(Math.random)
  const timerRef = useRef<number | undefined>(undefined)
  const hitsRef = useRef(0)
  const shotsRef = useRef(0)

  const [target, setTarget] = useState<Target>({ x: 50, y: 50, r: 10 })
  const [phase, setPhase] = useState<Phase>('ready')
  const [daily, setDaily] = useState(false)
  const [hits, setHits] = useState(0)
  const [shots, setShots] = useState(0)
  const [timeLeft, setTimeLeft] = useState(DURATION_S)
  const [score, setScore] = useState(0)
  const { best, isNewBest, record: recordBest, clearNewBest } = useLocalBest(
    `${BEST_KEY}${daily ? '.daily' : ''}`,
  )
  const { submitting, submitted, submit: handleSubmit, reset: resetSubmit } = useScoreSubmit(
    () => `aim${dailyRef.current ? '-daily' : ''}`,
    () => hitsRef.current * 10,
  )
  const [showLeaderboard, setShowLeaderboard] = useState(false)
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)

  const setPhaseSync = useCallback((p: Phase) => {
    phaseRef.current = p
    setPhase(p)
  }, [])

  const spawn = useCallback(() => {
    const r = 5 + rngRef.current() * 6 // 5-11% of width
    setTarget({
      x: r + rngRef.current() * (100 - r * 2),
      y: r + rngRef.current() * (100 - r * 2),
      r,
    })
  }, [])

  const finish = useCallback(() => {
    window.clearInterval(timerRef.current)
    const final = hitsRef.current * 10
    setScore(final)
    recordBest(final)
    setPhaseSync('over')
  }, [setPhaseSync, recordBest])

  const armTimer = useCallback(() => {
    window.clearInterval(timerRef.current)
    timerRef.current = window.setInterval(() => {
      setTimeLeft((s) => {
        if (s <= 1) {
          finish()
          return 0
        }
        return s - 1
      })
    }, 1000)
  }, [finish])

  const togglePause = useCallback(() => {
    if (phaseRef.current !== 'playing') return
    if (pausedRef.current) {
      pausedRef.current = false
      setPaused(false)
      armTimer()
    } else {
      pausedRef.current = true
      setPaused(true)
      window.clearInterval(timerRef.current)
    }
  }, [armTimer])

  const start = useCallback(() => {
    rngRef.current = dailyRef.current ? mulberry32(dailySeed()) : Math.random
    hitsRef.current = 0
    shotsRef.current = 0
    setHits(0)
    setShots(0)
    setScore(0)
    setTimeLeft(DURATION_S)
    clearNewBest()
    resetSubmit()
    pausedRef.current = false
    setPaused(false)
    setPhaseSync('playing')
    spawn()
    armTimer()
  }, [armTimer, setPhaseSync, spawn, clearNewBest, resetSubmit])

  const toggleDaily = useCallback(() => {
    const next = !dailyRef.current
    dailyRef.current = next
    setDaily(next)
    window.clearInterval(timerRef.current)
    pausedRef.current = false
    setPaused(false)
    setPhaseSync('ready')
  }, [setPhaseSync])

  const arenaClick = useCallback(
    (hit: boolean) => {
      if (phaseRef.current !== 'playing' || pausedRef.current) return
      shotsRef.current += 1
      setShots(shotsRef.current)
      if (hit) {
        hitsRef.current += 1
        setHits(hitsRef.current)
        setScore(hitsRef.current * 10)
        spawn()
      }
    },
    [spawn],
  )

  useEffect(() => () => window.clearInterval(timerRef.current), [])

  const accuracy = shots === 0 ? 100 : Math.round((hits / shots) * 100)

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:px-8">
        <div className="mb-4 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <ArrowLeft size={16} />
            {t('games.actions.backToHub')}
          </Link>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={togglePause}
              disabled={phase !== 'playing'}
              aria-label={paused ? t('games.pause.resume') : t('games.pause.pause')}
              title={paused ? t('games.pause.resume') : t('games.pause.pause')}
              className="inline-flex items-center rounded-lg p-2 text-sky-700 transition hover:bg-sky-500/10 disabled:opacity-40 dark:text-sky-300"
            >
              {paused ? <Play size={15} /> : <Pause size={15} />}
            </button>
            <button
              type="button"
              onClick={toggleDaily}
              aria-label={t('games.daily.daily')}
              title={t('games.daily.hint')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                daily
                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                  : 'text-slate-500 hover:bg-slate-500/10 dark:text-slate-400'
              }`}
            >
              <CalendarDays size={15} />
              <span className="hidden sm:inline">{t('games.daily.daily')}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowLeaderboard(true)}
              aria-label={t('games.aim.highScores')}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-500/10 dark:text-sky-300"
            >
              <Trophy size={15} />
              <span className="hidden sm:inline">{t('games.aim.highScores')}</span>
            </button>
          </div>
        </div>

        <div className="mb-4 flex h-9 items-center justify-between gap-2 text-sm">
          <span className="min-w-0 truncate font-semibold">
            {t('games.aim.time')}: {timeLeft}s
            <span className="ml-3 text-slate-500 dark:text-slate-400">
              {t('games.aim.hits')}: {hits} · {t('games.aim.accuracy')}: {accuracy}%
            </span>
          </span>
          <div className="flex items-center whitespace-nowrap gap-3">
            <span className="text-slate-500 dark:text-slate-400">
              {t('games.aim.best')}: {best}
            </span>
            <button
              type="button"
              onClick={start}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw size={14} />
              {t('games.aim.newGame')}
            </button>
          </div>
        </div>

        <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
          {daily
            ? `${t('games.daily.hint')} — ${dailyLabel()}`
            : t('games.aim.instructions')}
        </p>

        <div className="relative mx-auto w-full max-w-[560px]">
          {phase === 'ready' ? (
            <button
              type="button"
              onClick={start}
              className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl bg-slate-100 transition hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800"
            >
              <span className="rounded-xl bg-slate-800 px-6 py-3 text-lg font-bold text-white dark:bg-slate-200 dark:text-slate-900">
                {t('games.aim.tapToStart')}
              </span>
            </button>
          ) : (
            <div
              role="presentation"
              onPointerDown={() => arenaClick(false)}
              className="relative aspect-[4/3] w-full cursor-crosshair touch-none select-none rounded-2xl bg-slate-100 dark:bg-slate-900"
            >
              {phase === 'playing' && (
                <button
                  type="button"
                  aria-label="target"
                  onPointerDown={(e) => {
                    e.stopPropagation()
                    arenaClick(true)
                  }}
                  style={{
                    left: `${target.x}%`,
                    top: `${target.y}%`,
                    width: `${target.r}%`,
                    aspectRatio: '1',
                    transform: 'translate(-50%, -50%)',
                  }}
                  className="absolute rounded-full bg-red-500 ring-4 ring-red-300 transition-colors hover:bg-red-400 dark:ring-red-800"
                />
              )}
              {phase === 'over' && (
                <GameOverModal
                  title={t('games.aim.gameOver')}
                  isNewBest={isNewBest}
                  gameId={`aim${daily ? '-daily' : ''}`}
                  submitting={submitting}
                  submitted={submitted}
                  defaultNickname={getNickname() ?? ''}
                  onSubmit={handleSubmit}
                  onPlayAgain={start}
                  onShowLeaderboard={() => setShowLeaderboard(true)}
                >
                  <p className="text-sm text-slate-300">
                    {t('games.aim.hits')}: <span className="font-semibold text-white">{hits}</span>
                    <span className="mx-2">·</span>
                    {t('games.aim.accuracy')}: <span className="font-semibold text-white">{accuracy}%</span>
                  </p>
                  <p className="text-sm text-slate-300">
                    {t('games.aim.finalScore')}: <span className="font-semibold text-white">{score}</span>
                  </p>
                </GameOverModal>
              )}
              <PauseOverlay open={paused} onResume={togglePause} />
            </div>
          )}
        </div>

        <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
          {t('games.aim.hint')}
        </p>
      </main>

      {showLeaderboard && (
        <LeaderboardModal
          gameId={`aim${daily ? '-daily' : ''}`}
          title={`${t('games.titles.aim.name')}${daily ? ` — ${dailyLabel()}` : ''}`}
          onClose={() => setShowLeaderboard(false)}
        />
      )}
    </div>
  )
}
