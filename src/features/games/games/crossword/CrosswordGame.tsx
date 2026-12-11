import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCheck, ChevronDown, ChevronLeft, ChevronRight, Dices, Lightbulb, Pause, Play, Trophy } from 'lucide-react'
import { useTranslation } from '../../../../i18n'
import { getNickname, getPlayerId, setNickname } from '../../services/playerIdentity'
import { submitScore } from '../../services/leaderboardService'
import { clearGame, loadGame, saveGame, useAutoSave } from '../../services/saveGame'
import LeaderboardModal from '../../components/LeaderboardModal'
import PauseOverlay from '../../components/PauseOverlay'
import ResumePrompt from '../../components/ResumePrompt'
import CrosswordGrid from './CrosswordGrid'
import ClueList from './ClueList'
import VictoryModal from './VictoryModal'
import { buildPuzzle, cellsOf, type Built, type Clue } from './crossword'

type Phase = 'playing' | 'won'

const bestKey = (size: number) => `games-hub.best.crossword.${size}`
const saveId = (lang: string) => `crossword.${lang}`
const LETTER_RE = /[A-Za-zÀ-ÿĀ-ſЀ-ӿ]/u

interface CrossSave {
  built: Built
  entries: string[]
  activeCell: number
  activeClueIdx: number
  wrong: number[]
  hints: number
  elapsed: number
  paused: boolean
}

interface RawPuzzle {
  grid: string[]
  clues?: Record<string, string>
  across?: string[]
  down?: string[]
}

const fmt = (sec: number) =>
  `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`

const loadBest = (size: number): number => {
  try {
    return Number(localStorage.getItem(bestKey(size))) || 0
  } catch {
    return 0
  }
}
const saveBest = (size: number, v: number) => {
  try {
    localStorage.setItem(bestKey(size), String(v))
  } catch {
    // storage unavailable
  }
}

export default function CrosswordGame() {
  const { lang, t } = useTranslation()
  const [pack, setPack] = useState<RawPuzzle[] | null>(null)
  const [puzzleIdx, setPuzzleIdx] = useState(0)
  const [built, setBuilt] = useState<Built | null>(null)
  const [entries, setEntries] = useState<string[]>([])
  const [activeClue, setActiveClue] = useState<Clue | null>(null)
  const [activeCell, setActiveCell] = useState(0)
  const [wrong, setWrong] = useState<Set<number>>(new Set())
  const [hints, setHints] = useState(0)
  const [phase, setPhase] = useState<Phase>('playing')
  const [elapsed, setElapsed] = useState(0)
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)
  const [isNewBest, setIsNewBest] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [showLeaderboard, setShowLeaderboard] = useState(false)
  const [paused, setPaused] = useState(false)
  const [cluesOpen, setCluesOpen] = useState(false)
  const [pendingSave, setPendingSave] = useState<CrossSave | null>(() =>
    loadGame<CrossSave>(saveId(lang)),
  )
  const pendingSaveRef = useRef(pendingSave !== null)

  const inputRef = useRef<HTMLInputElement>(null)
  const gridWrapRef = useRef<HTMLDivElement>(null)
  const clueBarRef = useRef<HTMLDivElement>(null)
  const cluePanelRef = useRef<HTMLDivElement>(null)
  const lastClickRef = useRef(-1)
  const startRef = useRef<number | null>(null)
  const scoreRef = useRef(0)
  const pausedRef = useRef(false)

  // Lazy-load the locale's puzzle pack (falls back to English).
  useEffect(() => {
    let live = true
    import(`./packs/${lang}.json`)
      .catch(() => import('./packs/en.json'))
      .then((m) => {
        if (live) setPack((m.default ?? m) as RawPuzzle[])
      })
      .catch(() => {
        if (live) setPack([])
      })
    return () => {
      live = false
    }
  }, [lang])

  const size = built?.size ?? 15
  const par = built ? Math.max(60, Math.round(built.all.reduce((n, cl) => n + cl.len, 0) * 6)) : 300

  const deal = useCallback(() => {
    if (!pack?.length) return
    const raw = pack[puzzleIdx % pack.length]
    const b = raw.clues
      ? buildPuzzle(raw.grid, raw.clues)
      : buildPuzzle(raw.grid, raw.across ?? [], raw.down ?? [])
    setBuilt(b)
    setEntries(new Array(b.size * b.size).fill(''))
    setActiveClue(b.across[0] ?? null)
    setActiveCell(b.across.length ? b.across[0].row * b.size + b.across[0].col : 0)
    setWrong(new Set())
    lastClickRef.current = -1
    setHints(0)
    setCluesOpen(false)
    setPhase('playing')
    setElapsed(0)
    startRef.current = null
    setScore(0)
    scoreRef.current = 0
    setIsNewBest(false)
    setSubmitting(false)
    setSubmitted(false)
    setBest(loadBest(b.size))
    pausedRef.current = false
    setPaused(false)
    if (!pendingSaveRef.current) clearGame(saveId(lang))
  }, [pack, puzzleIdx, lang])

  useEffect(() => {
    deal()
  }, [deal])

  // Clue dropdown: light-dismiss (outside pointerdown / Escape), and scroll
  // the active clue into view on open.
  useEffect(() => {
    if (!cluesOpen) return
    cluePanelRef.current
      ?.querySelector('[data-active="true"]')
      ?.scrollIntoView({ block: 'nearest' })
    const onPointerDown = (e: PointerEvent) => {
      if (!clueBarRef.current?.contains(e.target as Node)) setCluesOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCluesOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [cluesOpen])

  useEffect(() => {
    if (phase !== 'playing' || paused) return
    const id = window.setInterval(() => {
      if (startRef.current !== null) {
        setElapsed((Date.now() - startRef.current) / 1000)
      }
    }, 500)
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
      focusInput()
    } else {
      pausedRef.current = true
      setPaused(true)
      inputRef.current?.blur()
    }
  }, [phase, elapsed])

  useAutoSave(() => {
    if (phase !== 'playing' || startRef.current === null || !built) return
    const sec = pausedRef.current ? elapsed : (Date.now() - startRef.current) / 1000
    saveGame<CrossSave>(saveId(lang), {
      built,
      entries,
      activeCell,
      activeClueIdx: activeClue ? built.all.indexOf(activeClue) : 0,
      wrong: [...wrong],
      hints,
      elapsed: sec,
      paused: pausedRef.current,
    })
  })

  const resumeSave = (s: CrossSave) => {
    setBuilt(s.built)
    setEntries(s.entries)
    setActiveClue(s.built.all[s.activeClueIdx] ?? s.built.across[0] ?? null)
    setActiveCell(s.activeCell)
    setWrong(new Set(s.wrong))
    setHints(s.hints)
    setElapsed(s.elapsed)
    startRef.current = Date.now() - s.elapsed * 1000
    pausedRef.current = s.paused
    setPaused(s.paused)
    setBest(loadBest(s.built.size))
    setPhase('playing')
    pendingSaveRef.current = false
    setPendingSave(null)
  }

  const discardSave = () => {
    clearGame(saveId(lang))
    pendingSaveRef.current = false
    setPendingSave(null)
  }

  const focusInput = () => inputRef.current?.focus({ preventScroll: true })
  const focusCell = (idx: number) =>
    gridWrapRef.current?.querySelector<HTMLElement>(`[data-cell="${idx}"]`)?.focus({ preventScroll: true })

  const isComplete = (arr: string[], b: Built): boolean =>
    b.all.every((cl) => cellsOf(cl, b.size).every((i, p) => arr[i] === cl.answer[p]))

  const finish = (hintCount: number) => {
    const sec = Math.max(1, (Date.now() - (startRef.current ?? Date.now())) / 1000)
    const sc = Math.max(50, Math.round(1500 * Math.min(4, par / sec)) - hintCount * 150)
    scoreRef.current = sc
    setScore(sc)
    if (sc > loadBest(size)) {
      saveBest(size, sc)
      setBest(sc)
      setIsNewBest(true)
    }
    setPhase('won')
    clearGame(saveId(lang))
  }

  const slotsAt = (idx: number): Clue[] => {
    if (!built) return []
    return built.all.filter((cl) => cellsOf(cl, built.size).includes(idx))
  }

  const select = (clue: Clue, cell?: number) => {
    setActiveClue(clue)
    setActiveCell(cell ?? clue.row * size + clue.col)
  }

  const pickClue = (clue: Clue) => {
    select(clue)
    focusInput()
  }

  const toggleDir = () => {
    if (!built || !activeClue) return
    const slots = slotsAt(activeCell)
    if (slots.length > 1) select(slots.find((s) => s !== activeClue) ?? activeClue, activeCell)
  }

  const moveSel = (dr: number, dc: number) => {
    if (!built || !activeClue) return
    const r = Math.floor(activeCell / built.size) + dr
    const c = (activeCell % built.size) + dc
    if (!isCellIdx(built, r, c)) return
    const nidx = r * built.size + c
    const slots = slotsAt(nidx)
    if (!slots.length) return
    const wantsCross = (dr !== 0) !== (activeClue.dir === 'd')
    const next = wantsCross
      ? (slots.find((s) => s.dir !== activeClue.dir) ?? slots[0])
      : (slots.find((s) => s.dir === activeClue.dir) ?? slots[0])
    select(next, nidx)
  }

  const cycleClue = (step: 1 | -1) => {
    if (!built || !activeClue) return
    const list = built.all
    const next = list[(list.indexOf(activeClue) + step + list.length) % list.length]
    select(next)
    focusCell(next.row * built.size + next.col)
  }

  const advance = (cells: number[], from: number, dir: 1 | -1) => {
    const pos = cells.indexOf(from)
    const np = pos + dir
    if (np >= 0 && np < cells.length) setActiveCell(cells[np])
  }

  // When a word fills, jump to the next clue with an empty cell (same direction first).
  const advanceToOpenClue = (arr: string[]) => {
    if (!built || !activeClue) return
    const i = built.all.indexOf(activeClue)
    for (const sameDir of [true, false]) {
      for (let k = 1; k <= built.all.length; k++) {
        const cl = built.all[(i + k) % built.all.length]
        if (sameDir && cl.dir !== activeClue.dir) continue
        const empty = cellsOf(cl, built.size).find((c) => arr[c] === '')
        if (empty !== undefined) {
          select(cl, empty)
          return
        }
      }
    }
  }

  const typeLetter = (ch: string) => {
    if (phase !== 'playing' || pausedRef.current || !activeClue || !built) return
    if (startRef.current === null) startRef.current = Date.now()
    const cells = cellsOf(activeClue, built.size)
    const next = entries.slice()
    next[activeCell] = ch.toUpperCase()
    setEntries(next)
    setWrong((w) => {
      const s = new Set(w)
      s.delete(activeCell)
      return s
    })
    if (isComplete(next, built)) {
      finish(hints)
      return
    }
    if (cells.every((i) => next[i] !== '')) advanceToOpenClue(next)
    else advance(cells, activeCell, 1)
  }

  const eraseLetter = () => {
    if (phase !== 'playing' || pausedRef.current || !activeClue || !built) return
    const cells = cellsOf(activeClue, built.size)
    const next = entries.slice()
    if (next[activeCell] !== '') {
      next[activeCell] = ''
      setEntries(next)
    } else {
      advance(cells, activeCell, -1)
    }
  }

  const onCellClick = (idx: number) => {
    const slots = slotsAt(idx)
    if (!slots.length) return
    let next: Clue
    if (idx === activeCell && idx === lastClickRef.current && slots.length > 1 && activeClue) {
      next = slots[slots.indexOf(activeClue) === 0 ? 1 : 0]
    } else {
      next = slots.find((s) => s.dir === activeClue?.dir) ?? slots[0]
    }
    lastClickRef.current = idx
    select(next, idx)
    focusInput()
  }

  const onGridKey = (e: React.KeyboardEvent) => {
    if (phase !== 'playing' || pausedRef.current) return
    switch (e.key) {
      case 'ArrowRight':
        e.preventDefault()
        moveSel(0, 1)
        return
      case 'ArrowLeft':
        e.preventDefault()
        moveSel(0, -1)
        return
      case 'ArrowDown':
        e.preventDefault()
        moveSel(1, 0)
        return
      case 'ArrowUp':
        e.preventDefault()
        moveSel(-1, 0)
        return
      case 'Tab':
        e.preventDefault()
        cycleClue(e.shiftKey ? -1 : 1)
        return
      case 'Backspace':
        e.preventDefault()
        eraseLetter()
        return
      case 'Enter':
      case ' ':
        e.preventDefault()
        toggleDir()
        return
    }
    if (e.key.length === 1 && LETTER_RE.test(e.key)) typeLetter(e.key)
  }

  const check = () => {
    if (!built || pausedRef.current || pendingSave) return
    const bad = new Set<number>()
    built.all.forEach((cl) => {
      cellsOf(cl, built.size).forEach((i, p) => {
        if (entries[i] !== '' && entries[i] !== cl.answer[p]) bad.add(i)
      })
    })
    setWrong(bad)
  }

  const reveal = () => {
    if (phase !== 'playing' || pausedRef.current || pendingSave || !activeClue || !built) return
    const cells = cellsOf(activeClue, built.size)
    const pos = cells.indexOf(activeCell)
    const next = entries.slice()
    next[activeCell] = activeClue.answer[pos]
    setEntries(next)
    setHints((h) => h + 1)
    setWrong((w) => {
      const s = new Set(w)
      s.delete(activeCell)
      return s
    })
    if (isComplete(next, built)) finish(hints + 1)
  }

  const solved = new Set<string>()
  if (built) {
    built.all.forEach((cl) => {
      if (cellsOf(cl, built.size).every((i, p) => entries[i] === cl.answer[p])) {
        solved.add(`${cl.dir}${cl.num}`)
      }
    })
  }

  const handleSubmit = async (nickname: string) => {
    const name = nickname.trim()
    if (!name || submitting) return
    setSubmitting(true)
    setNickname(name)
    const ok = await submitScore({
      gameId: 'crossword',
      playerId: getPlayerId(),
      nickname: name,
      score: scoreRef.current,
    })
    setSubmitting(false)
    if (ok) setSubmitted(true)
  }

  const dirLabel = activeClue
    ? t(activeClue.dir === 'a' ? 'games.crossword.across' : 'games.crossword.down')
    : ''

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
              onClick={() => setPuzzleIdx((i) => i + 1)}
              aria-label={t('games.crossword.newPuzzle')}
              title={t('games.crossword.newPuzzle')}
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
              {t('games.crossword.highScores')}
            </button>
          </div>
        </div>

        <div className="mb-3 flex items-center justify-between gap-3 text-sm">
          <span className="tabular-nums text-slate-500 dark:text-slate-400">{fmt(elapsed)}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={check}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300"
            >
              <CheckCheck size={14} />
              {t('games.crossword.check')}
            </button>
            <button
              type="button"
              onClick={reveal}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-3 py-2 text-xs font-medium text-amber-600 transition hover:bg-amber-500/25 dark:text-amber-400"
            >
              <Lightbulb size={14} />
              {t('games.crossword.reveal')}
            </button>
            <span className="text-slate-500 dark:text-slate-400">
              {t('games.crossword.best')}: {best}
            </span>
          </div>
        </div>

        {activeClue && (
          <div ref={clueBarRef} className="relative mb-3">
            <div className="flex items-center gap-2 rounded-lg bg-sky-500/10 px-3 py-2 text-sm">
              <button
                type="button"
                onClick={() => cycleClue(-1)}
                aria-label="previous clue"
                className="rounded p-1 text-sky-700 transition hover:bg-sky-500/15 dark:text-sky-300"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                onClick={() => setCluesOpen((o) => !o)}
                aria-expanded={cluesOpen}
                aria-controls="clue-dropdown"
                aria-haspopup="dialog"
                title={`${dirLabel} — ${t('games.crossword.clues')}`}
                className="flex min-w-0 flex-1 items-center rounded px-1 text-left transition hover:bg-sky-500/10"
              >
                <span className="min-w-0 flex-1 truncate">
                  <span className="mr-1 font-bold">{activeClue.num} {dirLabel}:</span>
                  {activeClue.text} <span className="text-slate-400 dark:text-slate-500">({activeClue.len})</span>
                </span>
                <ChevronDown
                  size={15}
                  className={`ml-1 shrink-0 text-slate-400 transition-transform dark:text-slate-500 ${cluesOpen ? 'rotate-180' : ''}`}
                />
              </button>
              <button
                type="button"
                onClick={() => cycleClue(1)}
                aria-label="next clue"
                className="rounded p-1 text-sky-700 transition hover:bg-sky-500/15 dark:text-sky-300"
              >
                <ChevronRight size={15} />
              </button>
            </div>
            {cluesOpen && built && (
              <div
                ref={cluePanelRef}
                id="clue-dropdown"
                className="absolute inset-x-0 top-full z-40 mt-1 max-h-[55vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900"
              >
                <ClueList
                  across={built.across}
                  down={built.down}
                  activeClue={activeClue}
                  solved={solved}
                  onPick={(cl) => {
                    if (cl === activeClue) toggleDir()
                    else pickClue(cl)
                    setCluesOpen(false)
                  }}
                />
              </div>
            )}
          </div>
        )}

        <div
          ref={gridWrapRef}
          onKeyDown={onGridKey}
          className="relative mx-auto w-full"
          style={{ maxWidth: size <= 7 ? 300 : size <= 11 ? 420 : 520 }}
        >
          {built && (
            <CrosswordGrid
              built={built}
              entries={entries}
              activeClue={activeClue}
              activeCell={activeCell}
              wrong={wrong}
              onCellClick={onCellClick}
            />
          )}

          <input
            ref={inputRef}
            type="text"
            value=""
            onChange={(e) => {
              const ch = e.target.value.slice(-1)
              if (LETTER_RE.test(ch)) typeLetter(ch.toUpperCase())
            }}
            onKeyDown={(e) => {
              e.stopPropagation()
              if (e.key.length === 1 && LETTER_RE.test(e.key)) return
              onGridKey(e)
            }}
            aria-label={t('games.crossword.enterLetter')}
            className="absolute left-0 top-0 h-1 w-1 opacity-0"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="characters"
            tabIndex={-1}
          />

          <div className="mt-4">
            {built && (
              <ClueList
                across={built.across}
                down={built.down}
                activeClue={activeClue}
                solved={solved}
                onPick={pickClue}
              />
            )}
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
              hints={hints}
              isNewBest={isNewBest}
              submitting={submitting}
              submitted={submitted}
              defaultNickname={getNickname() ?? ''}
              onSubmit={handleSubmit}
              onPlayAgain={() => setPuzzleIdx((i) => i + 1)}
              onShowLeaderboard={() => setShowLeaderboard(true)}
            />
          )}
        </div>
      </main>

      {showLeaderboard && (
        <LeaderboardModal
          gameId="crossword"
          title={t('games.titles.crossword.name')}
          onClose={() => setShowLeaderboard(false)}
        />
      )}
    </div>
  )
}

function isCellIdx(built: Built, r: number, c: number): boolean {
  return r >= 0 && r < built.size && c >= 0 && c < built.size && built.slotAt[r * built.size + c] !== -1
}
