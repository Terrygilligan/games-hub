import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Dices, Pause, Play, Trophy } from 'lucide-react'
import { useTranslation } from '../../../../i18n'
import { getNickname, getPlayerId, setNickname } from '../../services/playerIdentity'
import { submitScore } from '../../services/leaderboardService'
import { clearGame, loadGame, saveGame, useAutoSave } from '../../services/saveGame'
import LeaderboardModal from '../../components/LeaderboardModal'
import PauseOverlay from '../../components/PauseOverlay'
import ResumePrompt from '../../components/ResumePrompt'
import SudokuGrid from './SudokuGrid'
import NumberPad from './NumberPad'
import VictoryModal from './VictoryModal'
import { generate, type Grid } from './sudoku'

type Phase = 'playing' | 'won'

const MODES = [
  { key: 'easy', givens: 40, base: 1200, par: 300 },
  { key: 'medium', givens: 32, base: 2400, par: 480 },
  { key: 'hard', givens: 27, base: 4000, par: 720 },
] as const
type ModeKey = (typeof MODES)[number]['key']

const MODE_KEY = 'games-hub.sudoku.mode'
const BEST_PREFIX = 'games-hub.best.sudoku.'

const loadNum = (k: string): number => {
  try {
    return Number(localStorage.getItem(k)) || 0
  } catch {
    return 0
  }
}
const saveNum = (k: string, v: number) => {
  try {
    localStorage.setItem(k, String(v))
  } catch {
    // storage unavailable
  }
}
const loadMode = (): ModeKey => {
  const m = localStorage.getItem(MODE_KEY)
  return MODES.some((x) => x.key === m) ? (m as ModeKey) : 'easy'
}

const fmt = (sec: number) =>
  `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`

const saveId = (m: ModeKey) => `sudoku.${m}`

interface SudokuSave {
  mode: ModeKey
  puzzle: number[]
  entries: number[]
  solution: number[]
  notes: [number, number[]][]
  notesMode: boolean
  wrong: number[]
  mistakes: number
  elapsed: number
  paused: boolean
}

export default function SudokuGame() {
  const { t } = useTranslation()
  const [mode, setMode] = useState<ModeKey>(loadMode)
  const [puzzle, setPuzzle] = useState<Grid>([])
  const [entries, setEntries] = useState<Grid>([])
  const [solution, setSolution] = useState<Grid>([])
  const [notes, setNotes] = useState<Map<number, Set<number>>>(new Map())
  const [notesMode, setNotesMode] = useState(false)
  const [selected, setSelected] = useState<number | null>(null)
  const [wrong, setWrong] = useState<Set<number>>(new Set())
  const [mistakes, setMistakes] = useState(0)
  const [phase, setPhase] = useState<Phase>('playing')
  const [elapsed, setElapsed] = useState(0)
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(() => loadNum(BEST_PREFIX + loadMode()))
  const [isNewBest, setIsNewBest] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [showLeaderboard, setShowLeaderboard] = useState(false)
  const [paused, setPaused] = useState(false)
  const [pendingSave, setPendingSave] = useState<SudokuSave | null>(() => {
    for (const m of MODES) {
      const s = loadGame<SudokuSave>(saveId(m.key))
      if (s) return s
    }
    return null
  })
  const pendingSaveRef = useRef(pendingSave !== null)
  const skipDealRef = useRef(false)

  const startRef = useRef<number | null>(null)
  const scoreRef = useRef(0)
  const pausedRef = useRef(false)

  const cfg = MODES.find((m) => m.key === mode) as (typeof MODES)[number]

  useAutoSave(() => {
    if (phase !== 'playing' || startRef.current === null) return
    const sec = pausedRef.current ? elapsed : (Date.now() - startRef.current) / 1000
    saveGame<SudokuSave>(saveId(mode), {
      mode,
      puzzle,
      entries,
      solution,
      notes: [...notes].map(([k, s]) => [k, [...s]]),
      notesMode,
      wrong: [...wrong],
      mistakes,
      elapsed: sec,
      paused: pausedRef.current,
    })
  })

  const resumeSave = (s: SudokuSave) => {
    pendingSaveRef.current = false
    if (s.mode !== mode) {
      skipDealRef.current = true
      setMode(s.mode)
      setBest(loadNum(BEST_PREFIX + s.mode))
    }
    setPuzzle(s.puzzle)
    setSolution(s.solution)
    setEntries(s.entries)
    setNotes(new Map(s.notes.map(([k, v]) => [k, new Set(v)])))
    setNotesMode(s.notesMode)
    setWrong(new Set(s.wrong))
    setMistakes(s.mistakes)
    setElapsed(s.elapsed)
    startRef.current = Date.now() - s.elapsed * 1000
    pausedRef.current = s.paused
    setPaused(s.paused)
    setPhase('playing')
    setPendingSave(null)
  }

  const discardSave = () => {
    for (const m of MODES) clearGame(saveId(m.key))
    pendingSaveRef.current = false
    setPendingSave(null)
  }

  const deal = useCallback((m: ModeKey) => {
    const c = MODES.find((x) => x.key === m) as (typeof MODES)[number]
    const { puzzle: p, solution: s } = generate(c.givens)
    setPuzzle(p)
    setSolution(s)
    setEntries(p.slice())
    setNotes(new Map())
    setNotesMode(false)
    setSelected(null)
    setWrong(new Set())
    setMistakes(0)
    setPhase('playing')
    setElapsed(0)
    startRef.current = null
    setScore(0)
    scoreRef.current = 0
    setIsNewBest(false)
    setSubmitting(false)
    setSubmitted(false)
    setBest(loadNum(BEST_PREFIX + m))
    pausedRef.current = false
    setPaused(false)
    if (!pendingSaveRef.current) clearGame(saveId(m))
  }, [])

  useEffect(() => {
    if (skipDealRef.current) {
      skipDealRef.current = false
      return
    }
    deal(mode)
  }, [deal, mode])

  useEffect(() => {
    if (phase !== 'playing' || paused || startRef.current === null) return
    const id = window.setInterval(
      () => setElapsed((Date.now() - (startRef.current ?? Date.now())) / 1000),
      500,
    )
    return () => window.clearInterval(id)
  }, [phase, paused])

  const togglePause = useCallback(() => {
    if (phase !== 'playing') return
    if (pausedRef.current) {
      pausedRef.current = false
      setPaused(false)
      if (startRef.current !== null) {
        startRef.current = Date.now() - elapsed * 1000
      }
    } else {
      pausedRef.current = true
      setPaused(true)
      setSelected(null)
    }
  }, [phase, elapsed])

  const pickMode = (m: ModeKey) => {
    try {
      localStorage.setItem(MODE_KEY, m)
    } catch {
      // storage unavailable
    }
    setMode(m)
  }

  const placeNumber = (n: number) => {
    if (phase !== 'playing' || pausedRef.current || selected === null || puzzle[selected] !== 0) return
    if (startRef.current === null) startRef.current = Date.now()

    if (notesMode) {
      setNotes((prev) => {
        const next = new Map(prev)
        const set = new Set(next.get(selected) ?? [])
        if (set.has(n)) set.delete(n)
        else set.add(n)
        next.set(selected, set)
        return next
      })
      return
    }

    const next = entries.slice()
    next[selected] = n
    setEntries(next)
    setNotes((prev) => {
      const m = new Map(prev)
      m.delete(selected)
      return m
    })

    if (n !== solution[selected]) {
      setMistakes((m) => m + 1)
      setWrong((w) => new Set(w).add(selected))
    } else {
      setWrong((w) => {
        const s = new Set(w)
        s.delete(selected)
        return s
      })
    }

    if (next.every((v, i) => v === solution[i])) {
      const sec = Math.max(1, (Date.now() - (startRef.current ?? Date.now())) / 1000)
      const sc = Math.max(
        50,
        Math.round(cfg.base * Math.min(4, cfg.par / sec) - mistakes * 100),
      )
      scoreRef.current = sc
      setScore(sc)
      if (sc > loadNum(BEST_PREFIX + mode)) {
        saveNum(BEST_PREFIX + mode, sc)
        setBest(sc)
        setIsNewBest(true)
      }
      setPhase('won')
      clearGame(saveId(mode))
    }
  }

  const erase = () => {
    if (phase !== 'playing' || pausedRef.current || selected === null || puzzle[selected] !== 0) return
    const next = entries.slice()
    next[selected] = 0
    setEntries(next)
    setWrong((w) => {
      const s = new Set(w)
      s.delete(selected)
      return s
    })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (pendingSave) return
      if (e.key.toLowerCase() === 'p') {
        togglePause()
        return
      }
      if (pausedRef.current) return
      if (e.key >= '1' && e.key <= '9') placeNumber(Number(e.key))
      else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') erase()
      else if (e.key.startsWith('Arrow') && selected !== null) {
        const d = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key] ?? 0
        const ni = Math.max(0, Math.min(80, selected + d))
        setSelected(ni)
        e.preventDefault()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const handleSubmit = async (nickname: string) => {
    const name = nickname.trim()
    if (!name || submitting) return
    setSubmitting(true)
    setNickname(name)
    const ok = await submitScore({
      gameId: 'sudoku',
      playerId: getPlayerId(),
      nickname: name,
      score: scoreRef.current,
    })
    setSubmitting(false)
    if (ok) setSubmitted(true)
  }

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
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePause}
              disabled={phase !== 'playing'}
              aria-label={paused ? t('games.pause.resume') : t('games.pause.pause')}
              title={paused ? t('games.pause.resume') : t('games.pause.pause')}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-slate-200 text-slate-600 transition hover:bg-slate-300 disabled:opacity-40 dark:bg-slate-800 dark:text-slate-300"
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
            <button
              type="button"
              onClick={() => deal(mode)}
              aria-label={t('games.sudoku.newPuzzle')}
              title={t('games.sudoku.newPuzzle')}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-slate-200 text-slate-600 transition hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300"
            >
              <Dices size={16} />
            </button>
            <button
              type="button"
              onClick={() => setShowLeaderboard(true)}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-500/10 dark:text-sky-300"
            >
              <Trophy size={15} />
              {t('games.sudoku.highScores')}
            </button>
          </div>
        </div>

        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5">
            {MODES.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => pickMode(m.key)}
                aria-pressed={mode === m.key}
                className={`h-10 rounded-lg px-3 text-sm font-medium transition ${
                  mode === m.key
                    ? 'bg-sky-700 text-white'
                    : 'bg-slate-200 text-slate-600 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {t(`games.sudoku.${m.key}`)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-500 dark:text-slate-400">
              {t('games.sudoku.mistakes')}: {mistakes}
            </span>
            <span className="tabular-nums text-slate-500 dark:text-slate-400">{fmt(elapsed)}</span>
            <span className="text-slate-500 dark:text-slate-400">
              {t('games.sudoku.best')}: {best}
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[440px]">
          <SudokuGrid
            puzzle={puzzle}
            entries={entries}
            notes={notes}
            selected={selected}
            wrong={wrong}
            onSelect={setSelected}
          />
          <div className="mt-4">
            <NumberPad
              notesMode={notesMode}
              onNumber={placeNumber}
              onErase={erase}
              onToggleNotes={() => setNotesMode((v) => !v)}
            />
          </div>

          <PauseOverlay open={paused} onResume={togglePause} />
          <ResumePrompt
            open={pendingSave !== null}
            onResume={() => pendingSave && resumeSave(pendingSave)}
            onNew={discardSave}
          />

          {phase === 'won' && (
            <VictoryModal
              score={score}
              timeStr={fmt(elapsed)}
              mistakes={mistakes}
              isNewBest={isNewBest}
              submitting={submitting}
              submitted={submitted}
              defaultNickname={getNickname() ?? ''}
              onSubmit={handleSubmit}
              onPlayAgain={() => deal(mode)}
              onShowLeaderboard={() => setShowLeaderboard(true)}
            />
          )}
        </div>
      </main>

      {showLeaderboard && (
        <LeaderboardModal
          gameId="sudoku"
          title={t('games.titles.sudoku.name')}
          onClose={() => setShowLeaderboard(false)}
        />
      )}
    </div>
  )
}
