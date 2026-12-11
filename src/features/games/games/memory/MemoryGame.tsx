import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Pause, Play, Trophy } from 'lucide-react'
import { getDict, LANGS, useTranslation } from '../../../../i18n'
import type { Lang } from '../../../../i18n'
import { getNickname, getPlayerId, setNickname } from '../../services/playerIdentity'
import { submitScore } from '../../services/leaderboardService'
import { clearGame, loadGame, saveGame, useAutoSave } from '../../services/saveGame'
import LeaderboardModal from '../../components/LeaderboardModal'
import PauseOverlay from '../../components/PauseOverlay'
import ResumePrompt from '../../components/ResumePrompt'
import CardGrid from './CardGrid'
import type { MemoryCard } from './CardGrid'
import FoundPairs from './FoundPairs'
import ScoreBoard from './ScoreBoard'
import VictoryModal from './VictoryModal'
import { speak, speakWhenIdle, ttsSupported, voiceFor, voicesReady } from '../lexicon/speech'

const MODES = {
  classic: { cols: 4, pairs: 8 },
  expert: { cols: 6, pairs: 18 },
} as const
type Mode = keyof typeof MODES
type Phase = 'ready' | 'playing' | 'won'

const MATCH_MS = 350
const MISS_MS = 900
const WIN_DELAY_MS = 600

const bestKey = (mode: Mode) => `games-hub.best.memory.${mode}`
const saveId = (mode: Mode) => `memory.${mode}`
const LEARN_KEY = 'games-hub.memory.learn'

const loadLearn = (): Lang | null => {
  try {
    const v = localStorage.getItem(LEARN_KEY)
    return (LANGS as string[]).includes(v ?? '') ? (v as Lang) : null
  } catch {
    return null
  }
}

const langLabel = (l: Lang) => (l === 'en' ? 'EN-GB' : l.toUpperCase())

interface MemorySave {
  mode: Mode
  learn: Lang | null
  cards: MemoryCard[]
  moves: number
  found: number
  combo: number
  maxCombo: number
  elapsed: number
  paused: boolean
}


const loadBest = (mode: Mode): number => {
  try {
    return Number(localStorage.getItem(bestKey(mode))) || 0
  } catch {
    return 0
  }
}

const saveBest = (mode: Mode, v: number) => {
  try {
    localStorage.setItem(bestKey(mode), String(v))
  } catch {
    // storage unavailable — best won't persist
  }
}

const shuffle = <T,>(arr: T[]): T[] => {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Efficiency-weighted score: fewer moves + faster time + longer match streaks.
const calcScore = (pairs: number, moves: number, seconds: number, maxCombo: number): number => {
  const moveEff = pairs / moves
  const timeFactor = Math.min(2, Math.max(0.25, (pairs * 4) / Math.max(1, seconds)))
  return Math.round(pairs * 150 * moveEff * timeFactor) + maxCombo * 50
}

export default function MemoryGame() {
  const { lang, t } = useTranslation()

  const [mode, setMode] = useState<Mode>('classic')
  const [learn, setLearn] = useState<Lang | null>(loadLearn)
  const [phase, setPhase] = useState<Phase>('ready')
  const [cards, setCards] = useState<MemoryCard[]>([])
  const [moves, setMoves] = useState(0)
  const [found, setFound] = useState(0)
  const [combo, setCombo] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(() => loadBest('classic'))
  const [isNewBest, setIsNewBest] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [showLeaderboard, setShowLeaderboard] = useState(false)
  const [paused, setPaused] = useState(false)
  const [pendingSave, setPendingSave] = useState<MemorySave | null>(() => {
    for (const m of Object.keys(MODES) as Mode[]) {
      const s = loadGame<MemorySave>(saveId(m))
      if (s) return s
    }
    return null
  })
  const pendingSaveRef = useRef(pendingSave !== null)

  const lockRef = useRef(false)
  const pausedRef = useRef(false)
  const startRef = useRef(0)
  const maxComboRef = useRef(0)
  const roundRef = useRef(0)
  const scoreRef = useRef(0)

  const pairCount = MODES[mode].pairs
  const cols = MODES[mode].cols
  const learnLang = learn !== null && learn !== lang ? learn : null

  // Hint when TTS can't work: no speech engine (Android WebView), an engine
  // with zero voices after a grace period (WebView2/DDG), or no voice matching
  // the learn lang. `voiceschanged` re-checks so a late-arriving list clears it.
  const [voiceMissing, setVoiceMissing] = useState(false)
  useEffect(() => {
    if (!learnLang || !ttsSupported) {
      setVoiceMissing(learnLang !== null && !ttsSupported)
      return
    }
    const check = () => setVoiceMissing(voicesReady() && !voiceFor(learnLang))
    check()
    const timer = window.setTimeout(() => {
      setVoiceMissing(!voicesReady() || !voiceFor(learnLang))
    }, 1500)
    window.speechSynthesis.addEventListener('voiceschanged', check)
    return () => {
      window.clearTimeout(timer)
      window.speechSynthesis.removeEventListener('voiceschanged', check)
    }
  }, [learnLang])

  const dealCards = useCallback(
    (m: Mode): MemoryCard[] => {
      const words = getDict(lang).games.memory.words.filter((p) => p.length >= 2)
      const targetWords = learnLang
        ? getDict(learnLang).games.memory.words.filter((p) => p.length >= 2)
        : null
      const picks = shuffle([...words.keys()]).slice(0, MODES[m].pairs)
      return shuffle(
        picks.flatMap((wi, pairId) => [
          { id: pairId * 2, pairId, word: words[wi]![0], partner: targetWords?.[wi]?.[0], up: false, matched: false },
          { id: pairId * 2 + 1, pairId, word: words[wi]![1], partner: targetWords?.[wi]?.[1], up: false, matched: false },
        ]),
      )
    },
    [lang, learnLang],
  )

  useEffect(() => {
    if (phase === 'ready') setCards(dealCards(mode))
  }, [phase, mode, dealCards])

  useEffect(() => {
    setBest(loadBest(mode))
  }, [mode])

  useEffect(() => {
    if (phase !== 'playing' || paused) return
    const id = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startRef.current) / 1000))
    }, 250)
    return () => window.clearInterval(id)
  }, [phase, paused])

  const togglePause = useCallback(() => {
    if (phase !== 'playing') return
    if (pausedRef.current) {
      pausedRef.current = false
      setPaused(false)
      startRef.current = Date.now() - elapsed * 1000
    } else {
      pausedRef.current = true
      setPaused(true)
    }
  }, [phase, elapsed])

  useAutoSave(() => {
    if (phase !== 'playing' || moves === 0) return
    const sec = pausedRef.current
      ? elapsed
      : Math.floor((Date.now() - startRef.current) / 1000)
    saveGame<MemorySave>(saveId(mode), {
      mode,
      learn: learnLang,
      cards,
      moves,
      found,
      combo,
      maxCombo: maxComboRef.current,
      elapsed: sec,
      paused: pausedRef.current,
    })
  })

  const resumeSave = (s: MemorySave) => {
    pendingSaveRef.current = false
    setMode(s.mode)
    setLearn(s.learn ?? null)
    setBest(loadBest(s.mode))
    // unpaired open cards go face-down — the flip-back timeout died on unmount
    setCards(s.cards.map((c) => (c.matched ? c : { ...c, up: false })))
    setMoves(s.moves)
    setFound(s.found)
    setCombo(s.combo)
    maxComboRef.current = s.maxCombo
    setElapsed(s.elapsed)
    startRef.current = Date.now() - s.elapsed * 1000
    pausedRef.current = s.paused
    setPaused(s.paused)
    lockRef.current = false
    roundRef.current += 1
    setPhase('playing')
    setPendingSave(null)
  }

  const discardSave = () => {
    for (const m of Object.keys(MODES) as Mode[]) clearGame(saveId(m))
    pendingSaveRef.current = false
    setPendingSave(null)
  }

  const pickLearn = (l: Lang | null) => {
    setLearn(l)
    try {
      if (l) localStorage.setItem(LEARN_KEY, l)
      else localStorage.removeItem(LEARN_KEY)
    } catch {
      // storage unavailable
    }
    setPhase('ready')
    setBest(loadBest(mode))
  }

  const start = useCallback(() => {
    if (!pendingSaveRef.current) clearGame(saveId(mode))
    roundRef.current += 1
    lockRef.current = false
    pausedRef.current = false
    startRef.current = Date.now()
    maxComboRef.current = 0
    scoreRef.current = 0
    setMoves(0)
    setFound(0)
    setCombo(0)
    setElapsed(0)
    setScore(0)
    setIsNewBest(false)
    setSubmitting(false)
    setSubmitted(false)
    setPaused(false)
    setPhase('playing')
  }, [])

  const playAgain = useCallback(() => {
    setCards(dealCards(mode))
    start()
  }, [dealCards, mode, start])

  const finish = useCallback(
    (finalMoves: number, currentMode: Mode) => {
      const pairs = MODES[currentMode].pairs
      const sec = Math.max(1, Math.round((Date.now() - startRef.current) / 1000))
      setElapsed(sec)
      const sc = calcScore(pairs, finalMoves, sec, maxComboRef.current)
      scoreRef.current = sc
      setScore(sc)
      if (sc > loadBest(currentMode)) {
        saveBest(currentMode, sc)
        setBest(sc)
        setIsNewBest(true)
      }
      setPhase('won')
      clearGame(saveId(currentMode))
    },
    [],
  )

  const flip = (id: number) => {
    if (phase !== 'playing' || lockRef.current || pausedRef.current) return
    const target = cards.find((c) => c.id === id)
    if (!target || target.up || target.matched) return
    const next = cards.map((c) => (c.id === id ? { ...c, up: true } : c))
    setCards(next)
    if (learnLang && target.partner) speak(target.partner, learnLang)
    const open = next.filter((c) => c.up && !c.matched)
    if (open.length < 2) return

    const newMoves = moves + 1
    setMoves(newMoves)
    const [a, b] = open
    const round = roundRef.current

    if (a.pairId === b.pairId) {
      if (learnLang) {
        if (a.partner) speakWhenIdle(a.partner, learnLang)
        if (b.partner) speakWhenIdle(b.partner, learnLang)
      }
      const newCombo = combo + 1
      setCombo(newCombo)
      maxComboRef.current = Math.max(maxComboRef.current, newCombo)
      const newFound = found + 1
      setFound(newFound)
      lockRef.current = true
      window.setTimeout(() => {
        if (round !== roundRef.current) return
        setCards((cs) =>
          cs.map((c) => (c.id === a.id || c.id === b.id ? { ...c, matched: true } : c)),
        )
        lockRef.current = false
      }, MATCH_MS)
      if (newFound === pairCount) {
        window.setTimeout(() => {
          if (round === roundRef.current) finish(newMoves, mode)
        }, WIN_DELAY_MS)
      }
    } else {
      setCombo(0)
      lockRef.current = true
      window.setTimeout(() => {
        if (round !== roundRef.current) return
        setCards((cs) =>
          cs.map((c) => (c.id === a.id || c.id === b.id ? { ...c, up: false } : c)),
        )
        lockRef.current = false
      }, MISS_MS)
    }
  }

  const foundRows = learnLang
    ? cards
        .filter((c) => c.matched && c.partner)
        .map((c) => ({ target: c.partner!, native: c.word }))
    : []

  const handleSubmit = async (nickname: string) => {
    const name = nickname.trim()
    if (!name || submitting) return
    setSubmitting(true)
    setNickname(name)
    const ok = await submitScore({
      gameId: 'memory',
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
              onClick={() => setShowLeaderboard(true)}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-500/10 dark:text-sky-300"
            >
              <Trophy size={15} />
              {t('games.memory.highScores')}
            </button>
          </div>
        </div>

        <ScoreBoard
          moves={moves}
          elapsed={elapsed}
          combo={combo}
          found={found}
          total={pairCount}
          best={best}
        />

        <div className="mt-3 flex flex-col items-end gap-1 text-xs">
          <div className="flex items-center gap-2">
            <label
              htmlFor="memory-learn"
              className="font-medium text-slate-500 dark:text-slate-400"
            >
              {t('games.memory.learning')}
            </label>
            <select
              id="memory-learn"
              value={learnLang ?? ''}
              onChange={(e) => pickLearn(e.target.value === '' ? null : (e.target.value as Lang))}
              className="h-8 rounded-lg border border-slate-300 bg-white px-1.5 font-semibold text-slate-700 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="">{t('games.memory.learningOff')}</option>
              {LANGS.filter((l) => l !== lang).map((l) => (
                <option key={l} value={l}>
                  {langLabel(l)}
                </option>
              ))}
            </select>
          </div>
          {voiceMissing && (
            <p role="status" className="text-right text-amber-600 dark:text-amber-400">
              {t('games.memory.voiceMissing')}
            </p>
          )}
        </div>

        <div className="relative mx-auto mt-4 w-full max-w-[480px]">
          <CardGrid cards={cards} cols={cols} onFlip={flip} />

          {phase === 'ready' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl bg-slate-950/70 p-4 text-center backdrop-blur-sm">
              <span className="max-w-xs px-2 text-sm text-slate-300">
                {t('games.memory.instructions')}
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {(Object.keys(MODES) as Mode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={m === mode}
                    onClick={() => setMode(m)}
                    className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                      m === mode
                        ? 'bg-sky-700 text-white'
                        : 'bg-slate-700/80 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    {t(`games.memory.${m}`)}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={start}
                className="mt-1 h-11 rounded-xl bg-sky-700 px-8 text-sm font-semibold text-white transition hover:bg-sky-600"
              >
                {t('games.memory.tapToStart')}
              </button>
            </div>
          )}

          <PauseOverlay open={paused} onResume={togglePause} />
          <ResumePrompt
            open={pendingSave !== null}
            onResume={() => pendingSave && resumeSave(pendingSave)}
            onNew={discardSave}
          />

          {phase === 'won' && (
            <VictoryModal
              score={score}
              moves={moves}
              elapsed={elapsed}
              isNewBest={isNewBest}
              submitting={submitting}
              submitted={submitted}
              defaultNickname={getNickname() ?? ''}
              onSubmit={handleSubmit}
              onPlayAgain={playAgain}
              onShowLeaderboard={() => setShowLeaderboard(true)}
            />
          )}
        </div>

        {learnLang && (
          <FoundPairs pairs={foundRows} onSpeak={(w) => speak(w, learnLang)} />
        )}
      </main>

      {showLeaderboard && (
        <LeaderboardModal
          gameId="memory"
          title={t('games.titles.memory.name')}
          onClose={() => setShowLeaderboard(false)}
        />
      )}
    </div>
  )
}
