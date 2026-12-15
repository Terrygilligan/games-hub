// Word Search — standalone uses the per-locale dictionary lists; the shared
// learn pref flips it into passive-learner mode (uiLang clues → learnLang
// grid words from pairs.json). Scoring/leaderboards/daily are standalone-only
// — learning stays relaxed, no competition.
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CalendarDays, Pause, Play, RotateCcw, Trophy, Volume2 } from 'lucide-react'
import { getDict, useTranslation } from '../../../../i18n'
import type { Lang } from '../../../../i18n'
import { getNickname } from '../../services/playerIdentity'
import { clearGame, loadGame, saveGame, useAutoSave } from '../../services/saveGame'
import { dailyLabel, dailySeed } from '../../services/daily'
import LeaderboardModal from '../../components/LeaderboardModal'
import LearnSelect from '../../components/LearnSelect'
import PauseOverlay from '../../components/PauseOverlay'
import ResumePrompt from '../../components/ResumePrompt'
import WordSearchGrid from './WordSearchGrid'
import WordList from './WordList'
import type { WordItem } from './WordList'
import GameOverModal from '../shared/GameOverModal'
import { useLocalBest } from '../shared/useLocalBest'
import { useScoreSubmit } from '../shared/useScoreSubmit'
import { formatTime } from '../shared/useStopwatch'
import { generate, gridForm, isCandidate, placementCells, seededShuffle } from './generator'
import type { Board, Placement } from './generator'
import { fieldOf, learnLangsFor, learnedItems, loadPairs, useLearnLang } from '../../services/learning'
import type { PairsFile } from '../../services/learning'
import { speak } from '../lexicon/speech'

const MODES = {
  starter: { size: 8, words: 6 }, // learner-only easy board
  classic: { size: 10, words: 8 },
  expert: { size: 12, words: 12 },
} as const
type Mode = keyof typeof MODES
type Phase = 'playing' | 'won'
type Item = WordItem & { form: string; known?: boolean }

const saveId = (mode: Mode) => `word-search.${mode}`
const bestKey = (mode: Mode, daily: boolean) =>
  `games-hub.best.word-search.${mode}${daily ? '.daily' : ''}`
const boardId = (mode: Mode, daily: boolean) => `word-search${daily ? '-daily' : ''}.${mode}`

interface WsSave {
  mode: Mode
  daily: boolean
  day?: string
  learnLang: Lang | null
  gridLang: string
  seed: number
  items: Item[]
  found: string[]
  elapsed: number
  paused: boolean
}

const standalonePool = (uiLang: Lang, size: number): Item[] => {
  const d = getDict(uiLang).games.dictionary
  const seen = new Set<string>()
  const out: Item[] = []
  for (const w of [...d.fourLetter, ...d.fiveLetter, ...d.sixLetter]) {
    if (!isCandidate(w, size)) continue
    const form = gridForm(w)
    if (seen.has(form)) continue
    seen.add(form)
    out.push({ id: w, clue: w, target: w, form })
  }
  return out
}

// Concepts the learner already marked learned — en keys (small-words,
// phrases) or bg infinitives (verbs). Preferred in the learner board so the
// first puzzles recycle known vocab (easier start + spaced repetition).
const knownMarks = (): Set<string> => {
  const s = new Set<string>()
  for (const t of ['small-words', 'phrases', 'verbs'] as const) {
    for (const k of learnedItems(t)) s.add(k)
  }
  return s
}

const learnerPool = (file: PairsFile, uiLang: Lang, learnLang: Lang, size: number): Item[] => {
  const marks = knownMarks()
  const seen = new Set<string>()
  const out: Item[] = []
  for (const [en, e] of Object.entries(file.pairs)) {
    const clue = fieldOf(en, e, uiLang)
    const target = fieldOf(en, e, learnLang)
    if (!clue || !target || !isCandidate(target, size)) continue
    const form = gridForm(target)
    if (seen.has(form)) continue
    seen.add(form)
    out.push({ id: en, clue, target, form, known: marks.has(en) || marks.has(target) })
  }
  return out
}

// First `count` items whose grid forms don't contain each other — a word
// hidden entirely inside another would be ambiguous to mark.
const pickItems = (ordered: Item[], count: number): Item[] => {
  const out: Item[] = []
  for (const it of ordered) {
    if (out.length >= count) break
    if (out.some((o) => it.form.includes(o.form) || o.form.includes(it.form))) continue
    out.push(it)
  }
  return out
}

export default function WordSearchGame() {
  const { lang, t } = useTranslation()

  const [mode, setMode] = useState<Mode>('classic')
  const [learn, setLearn] = useLearnLang()
  const [file, setFile] = useState<PairsFile | null>(null)
  const [daily, setDaily] = useState(false)
  const [phase, setPhase] = useState<Phase>('playing')
  const [board, setBoard] = useState<Board | null>(null)
  const [items, setItems] = useState<Item[]>([])
  const [found, setFound] = useState<Set<string>>(new Set())
  const [elapsed, setElapsed] = useState(0)
  const [score, setScore] = useState(0)
  const { best, isNewBest, record: recordBest, clearNewBest } = useLocalBest(
    bestKey(mode, daily),
  )
  const { submitting, submitted, submit: handleSubmit, reset: resetSubmit } = useScoreSubmit(
    () => boardId(mode, dailyRef.current),
    () => scoreRef.current,
  )
  const [showLeaderboard, setShowLeaderboard] = useState(false)
  const [paused, setPaused] = useState(false)
  const [pendingSave, setPendingSave] = useState<WsSave | null>(() => {
    for (const m of Object.keys(MODES) as Mode[]) {
      const s = loadGame<WsSave>(saveId(m))
      if (s) return s
    }
    return null
  })
  const pendingSaveRef = useRef(pendingSave !== null)
  const builtRef = useRef<{
    mode: Mode
    daily: boolean
    learner: boolean
    learnLang: Lang | null
    lang: Lang
  } | null>(null)
  const placementsRef = useRef<Map<string, Placement>>(new Map())
  const seedRef = useRef(0)
  const startRef = useRef(0)
  const pausedRef = useRef(false)
  const dailyRef = useRef(false)
  const scoreRef = useRef(0)

  const learnLang = learn !== null && learn !== lang ? learn : null
  const learnOptions = file ? learnLangsFor(file, lang) : []
  const learner = !!(learnLang && learnOptions.includes(learnLang))
  const gridLang = learner && learnLang ? learnLang : lang

  const newGame = useCallback(
    (m: Mode, dl: boolean, lr: boolean, ll: Lang | null, f: PairsFile | null) => {
      const { size, words } = MODES[m]
      const seed = dl
        ? dailySeed() * 2 + (m === 'expert' ? 1 : 0)
        : Math.floor(Math.random() * 2 ** 31)
      const gl = lr && ll ? ll : lang
      const pool = lr && ll && f ? learnerPool(f, lang, ll, size) : standalonePool(lang, size)
      // Learner boards deal already-marked words first, then fresh vocab.
      const ordered =
        lr && ll
          ? [
              ...seededShuffle(
                pool.filter((i) => i.known),
                seed,
              ),
              ...seededShuffle(
                pool.filter((i) => !i.known),
                seed + 1,
              ),
            ]
          : seededShuffle(pool, seed)
      const picked = pickItems(ordered, words)
      const b = generate(
        size,
        picked.map((i) => i.form),
        picked.length,
        seed,
        gl,
      )
      const map = new Map<string, Placement>()
      b.placements.forEach((p, i) => map.set(b.words[i]!, p))
      placementsRef.current = map
      seedRef.current = seed
      setItems(
        picked
          .filter((i) => b.words.includes(i.form))
          .sort((a, b2) => a.clue.localeCompare(b2.clue, lang)),
      )
      setBoard(b)
      setFound(new Set())
      setElapsed(0)
      setScore(0)
      scoreRef.current = 0
      clearNewBest()
      resetSubmit()
      pausedRef.current = false
      setPaused(false)
      startRef.current = Date.now()
      setPhase('playing')
      builtRef.current = { mode: m, daily: dl, learner: lr, learnLang: ll, lang }
      if (!pendingSaveRef.current) clearGame(saveId(m))
    },
    [lang, clearNewBest, resetSubmit],
  )

  useEffect(() => {
    void loadPairs()
      .then(setFile)
      .catch(() => setFile({ _generated: '', pairs: {} }))
  }, [])

  useEffect(() => {
    if (pendingSaveRef.current) return // hold off until resume decision
    if (learnLang && !file) return // learn pref set — wait for the corpus
    const built = builtRef.current
    if (
      built &&
      built.mode === mode &&
      built.daily === daily &&
      built.learner === learner &&
      built.learnLang === learnLang &&
      built.lang === lang
    )
      return // board already matches this config (e.g. post-resume)
    newGame(mode, daily, learner, learnLang, file)
  }, [mode, daily, learner, learnLang, file, lang, newGame])

  useEffect(() => {
    if (phase !== 'playing' || paused || !board) return
    const id = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startRef.current) / 1000))
    }, 250)
    return () => window.clearInterval(id)
  }, [phase, paused, board])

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
    if (phase !== 'playing' || !board || found.size === 0) return
    saveGame<WsSave>(saveId(mode), {
      mode,
      daily: dailyRef.current,
      day: dailyRef.current ? dailyLabel() : undefined,
      learnLang: learner ? learnLang : null,
      gridLang,
      seed: seedRef.current,
      items,
      found: [...found],
      elapsed: pausedRef.current
        ? elapsed
        : Math.floor((Date.now() - startRef.current) / 1000),
      paused: pausedRef.current,
    })
  })

  const resumeSave = (s: WsSave) => {
    if (s.daily && s.day !== dailyLabel()) {
      discardSave()
      return
    }
    pendingSaveRef.current = false
    builtRef.current = {
      mode: s.mode,
      daily: s.daily,
      learner: !!s.learnLang,
      learnLang: s.learnLang,
      lang,
    }
    setMode(s.mode)
    dailyRef.current = s.daily
    setDaily(s.daily)
    setLearn(s.learnLang ?? null)
    seedRef.current = s.seed
    const b = generate(
      MODES[s.mode].size,
      s.items.map((i) => i.form),
      s.items.length,
      s.seed,
      s.gridLang,
    )
    const map = new Map<string, Placement>()
    b.placements.forEach((p, i) => map.set(b.words[i]!, p))
    placementsRef.current = map
    setItems(s.items)
    setBoard(b)
    setFound(new Set(s.found))
    setElapsed(s.elapsed)
    startRef.current = Date.now() - s.elapsed * 1000
    pausedRef.current = s.paused
    setPaused(s.paused)
    setPhase('playing')
    setPendingSave(null)
  }

  const discardSave = () => {
    for (const m of Object.keys(MODES) as Mode[]) clearGame(saveId(m))
    pendingSaveRef.current = false
    setPendingSave(null)
    newGame(mode, daily, learner, learnLang, file)
  }

  const toggleDaily = () => {
    const next = !dailyRef.current
    dailyRef.current = next
    setDaily(next)
  }

  const pickLearn = (l: Lang | null) => {
    setLearn(l)
    const becomesLearner = l !== null && l !== lang && learnOptions.includes(l)
    if (becomesLearner) setMode('starter')
    else if (mode === 'starter') setMode('classic')
  }

  const foundCells = new Set<string>()
  for (const it of items) {
    if (!found.has(it.id)) continue
    const p = placementsRef.current.get(it.form)
    if (p) for (const c of placementCells(p)) foundCells.add(`${c.r},${c.c}`)
  }

  const finish = (count: number) => {
    const sec = Math.max(1, Math.round((Date.now() - startRef.current) / 1000))
    setElapsed(sec)
    if (!learner) {
      const sc = count * 100 + Math.max(0, MODES[mode].words * 30 - sec) * 5
      scoreRef.current = sc
      setScore(sc)
      recordBest(sc)
    }
    setPhase('won')
    clearGame(saveId(mode))
  }

  const onSelect = (w: string) => {
    if (phase !== 'playing' || pausedRef.current) return
    const rev = [...w].reverse().join('')
    const hit = items.find((i) => !found.has(i.id) && (i.form === w || i.form === rev))
    if (!hit) return
    const next = new Set(found)
    next.add(hit.id)
    setFound(next)
    if (learner && learnLang) speak(hit.target, learnLang)
    if (next.size === items.length) finish(next.size)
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
            {!learner && (
              <>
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
                  aria-label={t('games.wordsearch.highScores')}
                  title={t('games.wordsearch.highScores')}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-500/10 dark:text-sky-300"
                >
                  <Trophy size={15} />
                  <span className="hidden sm:inline">{t('games.wordsearch.highScores')}</span>
                </button>
              </>
            )}
          </div>
        </div>

        <div className="mb-3 flex items-center justify-between text-sm">
          <span className="font-semibold">
            {t('games.wordsearch.found', { found: found.size, total: items.length })}
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            {t('games.wordsearch.time')}: {formatTime(elapsed)}
            {!learner && (
              <span className="ml-3">
                {t('games.wordsearch.best')}: {best}
              </span>
            )}
          </span>
        </div>

        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            {(Object.keys(MODES) as Mode[])
              .filter((m) => learner || m !== 'starter')
              .map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={m === mode}
                onClick={() => setMode(m)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  m === mode
                    ? 'bg-sky-700 text-white'
                    : 'bg-slate-200 text-slate-600 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {t(`games.wordsearch.${m}`)}
              </button>
            ))}
            {!daily && (
              <button
                type="button"
                onClick={() => newGame(mode, daily, learner, learnLang, file)}
                aria-label={t('games.wordsearch.newPuzzle')}
                title={t('games.wordsearch.newPuzzle')}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <RotateCcw size={13} />
                {t('games.wordsearch.newPuzzle')}
              </button>
            )}
          </div>
          {learnOptions.length > 0 ? (
            <LearnSelect
              id="wordsearch-learn"
              learn={learner ? learnLang : null}
              options={learnOptions}
              onChange={pickLearn}
            />
          ) : (
            file && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('games.wordsearch.learnComingSoon')}
              </p>
            )
          )}
        </div>

        <div className="relative mx-auto w-full max-w-[520px]">
          {board && (
            <WordSearchGrid
              size={board.size}
              grid={board.grid}
              foundCells={foundCells}
              disabled={phase !== 'playing'}
              onSelect={onSelect}
            />
          )}

          <PauseOverlay open={paused} onResume={togglePause} />
          <ResumePrompt
            open={pendingSave !== null}
            onResume={() => pendingSave && resumeSave(pendingSave)}
            onNew={discardSave}
          />

          {phase === 'won' && (
            <GameOverModal
              title={t('games.wordsearch.victory')}
              isNewBest={!learner && isNewBest}
              canSubmit={!learner}
              gameId={boardId(mode, dailyRef.current)}
              submitting={submitting}
              submitted={submitted}
              defaultNickname={getNickname() ?? ''}
              onSubmit={handleSubmit}
              onPlayAgain={() => newGame(mode, daily, learner, learnLang, file)}
              onShowLeaderboard={learner ? undefined : () => setShowLeaderboard(true)}
            >
              {learner ? (
                <>
                  <div className="max-h-48 w-full overflow-y-auto rounded-xl bg-white/5 px-3 py-2 text-left text-sm">
                    {items.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => learnLang && speak(p.target, learnLang)}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-slate-200 transition hover:bg-white/10"
                      >
                        <span>
                          {p.clue} <span className="text-slate-500">→</span>{' '}
                          <span className="font-semibold text-sky-300">{p.target}</span>
                        </span>
                        <Volume2 size={13} className="shrink-0 text-sky-300" />
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-slate-400">
                    {t('games.wordsearch.time')}: {formatTime(elapsed)}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm text-slate-300">
                    {t('games.wordsearch.finalScore')}:{' '}
                    <span className="font-semibold text-white">{score}</span>
                  </p>
                  <p className="text-xs text-slate-400">
                    {t('games.wordsearch.time')}: {formatTime(elapsed)}
                  </p>
                </>
              )}
            </GameOverModal>
          )}
        </div>

        <div className="mt-4">
          <WordList
            items={items}
            found={found}
            learner={learner}
            onSpeak={(it) => learnLang && speak(it.target, learnLang)}
          />
        </div>

        <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
          {learner
            ? t('games.wordsearch.instructionsLearn')
            : daily
              ? `${t('games.daily.hint')} — ${dailyLabel()}`
              : t('games.wordsearch.instructions')}
        </p>
      </main>

      {showLeaderboard && (
        <LeaderboardModal
          gameId={boardId(mode, dailyRef.current)}
          title={t('games.titles.word-search.name')}
          onClose={() => setShowLeaderboard(false)}
        />
      )}
    </div>
  )
}
