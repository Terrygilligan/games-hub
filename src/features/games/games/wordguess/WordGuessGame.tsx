import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, HelpCircle, Lightbulb, Trophy, Volume2 } from 'lucide-react'
import { getDict, useTranslation } from '../../../../i18n'
import { getNickname } from '../../services/playerIdentity'
import { clearGame, loadGame, saveGame, useAutoSave } from '../../services/saveGame'
import LeaderboardModal from '../../components/LeaderboardModal'
import ResumePrompt from '../../components/ResumePrompt'
import GuessGrid from './GuessGrid'
import type { LetterState } from './GuessGrid'
import { MAX_GUESSES, WORD_LEN } from './GuessGrid'
import Keyboard from './Keyboard'
import GameOverModal from '../shared/GameOverModal'
import { useLocalBest } from '../shared/useLocalBest'
import { useScoreSubmit } from '../shared/useScoreSubmit'
import RulesModal from './RulesModal'
import { fetchHint } from './hintService'
import { speak } from '../lexicon/speech'
import { lookup, useLearnLang } from '../../services/learning'

type Phase = 'playing' | 'won' | 'lost'

const saveId = (lang: string) => `word-guess.${lang}`

interface WordGuessSave {
  target: string
  guesses: string[]
  states: LetterState[][]
  current: string
  letterStates: Record<string, LetterState>
  hintUsed: boolean
  hint: string | null
}

const BEST_KEY = 'games-hub.best.word-guess'
const STREAK_KEY = 'games-hub.wordguess.streak'
const MAX_STREAK_KEY = 'games-hub.wordguess.max'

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

const evaluate = (guess: string, target: string): LetterState[] => {
  const res: LetterState[] = Array(WORD_LEN).fill('absent')
  const remaining: Record<string, number> = {}
  for (let i = 0; i < WORD_LEN; i++) {
    if (guess[i] === target[i]) res[i] = 'correct'
    else remaining[target[i]] = (remaining[target[i]] ?? 0) + 1
  }
  for (let i = 0; i < WORD_LEN; i++) {
    if (res[i] !== 'correct' && (remaining[guess[i]] ?? 0) > 0) {
      res[i] = 'present'
      remaining[guess[i]]--
    }
  }
  return res
}

const mergeStates = (
  prev: Record<string, LetterState>,
  guess: string,
  states: LetterState[],
): Record<string, LetterState> => {
  const rank = { absent: 0, present: 1, correct: 2 }
  const next = { ...prev }
  for (let i = 0; i < WORD_LEN; i++) {
    const l = guess[i]
    if (rank[states[i]] > rank[next[l] ?? 'absent' as LetterState]) next[l] = states[i]
  }
  return next
}

export default function WordGuessGame() {
  const { lang, t } = useTranslation()

  const dict = getDict(lang).games
  const dictSet = useMemo(
    () => new Set(dict.dictionary.fiveLetter.filter((w) => w.length === WORD_LEN)),
    [dict],
  )
  const keyRows = dict.wordguess.keys as string[][]
  const keySet = useMemo(() => new Set(keyRows.flat()), [keyRows])

  const [target, setTarget] = useState('')
  const [guesses, setGuesses] = useState<string[]>([])
  const [states, setStates] = useState<LetterState[][]>([])
  const [current, setCurrent] = useState('')
  const [letterStates, setLetterStates] = useState<Record<string, LetterState>>({})
  const [phase, setPhase] = useState<Phase>('playing')
  const [error, setError] = useState<string | null>(null)
  const [streak, setStreak] = useState(() => loadNum(STREAK_KEY))
  const [score, setScore] = useState(0)
  const { best, isNewBest, record: recordBest, clearNewBest } = useLocalBest(BEST_KEY)
  const { submitting, submitted, submit: handleSubmit, reset: resetSubmit } = useScoreSubmit(
    () => 'word-guess',
    () => scoreRef.current,
  )
  const [showLeaderboard, setShowLeaderboard] = useState(false)
  const [showRules, setShowRules] = useState(false)
  const [hintUsed, setHintUsed] = useState(false)
  const [hint, setHint] = useState<string | null>(null)
  const [hintLoading, setHintLoading] = useState(false)
  const [learn] = useLearnLang()
  const learnLang = learn !== null && learn !== lang ? learn : null
  const [reveal, setReveal] = useState<{ from: string; to: string } | null>(null)
  const [pendingSave, setPendingSave] = useState<WordGuessSave | null>(() =>
    loadGame<WordGuessSave>(saveId(lang)),
  )
  const pendingSaveRef = useRef(pendingSave !== null)
  const scoreRef = useRef(0)

  useAutoSave(() => {
    if (phase !== 'playing' || guesses.length === 0) return
    saveGame<WordGuessSave>(saveId(lang), {
      target,
      guesses,
      states,
      current,
      letterStates,
      hintUsed,
      hint,
    })
  })

  const resumeSave = (s: WordGuessSave) => {
    setTarget(s.target)
    setGuesses(s.guesses)
    setStates(s.states)
    setCurrent(s.current)
    setLetterStates(s.letterStates)
    setHintUsed(s.hintUsed)
    setHint(s.hint)
    setPhase('playing')
    pendingSaveRef.current = false
    setPendingSave(null)
  }

  const discardSave = () => {
    clearGame(saveId(lang))
    pendingSaveRef.current = false
    setPendingSave(null)
  }

  const newGame = useCallback(() => {
    const pool = getDict(lang).games.dictionary.fiveLetter.filter((w) => w.length === WORD_LEN)
    setTarget(pool[Math.floor(Math.random() * pool.length)] ?? '')
    setGuesses([])
    setStates([])
    setCurrent('')
    setLetterStates({})
    setPhase('playing')
    setError(null)
    setScore(0)
    scoreRef.current = 0
    clearNewBest()
    resetSubmit()
    setHintUsed(false)
    setHint(null)
    setHintLoading(false)
    if (!pendingSaveRef.current) clearGame(saveId(lang))
  }, [lang, clearNewBest, resetSubmit])

  useEffect(() => {
    newGame()
  }, [newGame])

  const flashError = (msg: string) => {
    setError(msg)
    window.setTimeout(() => setError(null), 1200)
  }

  const addLetter = useCallback(
    (letter: string) => {
      if (phase !== 'playing' || current.length >= WORD_LEN) return
      setCurrent((c) => c + letter.toUpperCase())
    },
    [phase, current.length],
  )

  const backspace = useCallback(() => {
    setCurrent((c) => c.slice(0, -1))
  }, [])

  const submit = useCallback(() => {
    if (phase !== 'playing') return
    const guess = current.toUpperCase()
    if (guess.length < WORD_LEN) return
    if (!dictSet.has(guess)) flashError(t('games.wordguess.notInList'))
    const evalStates = evaluate(guess, target)
    const newGuesses = [...guesses, guess]
    setGuesses(newGuesses)
    setStates((s) => [...s, evalStates])
    setLetterStates((ls) => mergeStates(ls, guess, evalStates))
    setCurrent('')

    if (guess === target) {
      const newStreak = streak + 1
      setStreak(newStreak)
      saveNum(STREAK_KEY, newStreak)
      if (newStreak > loadNum(MAX_STREAK_KEY)) saveNum(MAX_STREAK_KEY, newStreak)
      const sc = (MAX_GUESSES + 1 - newGuesses.length - (hintUsed ? 1 : 0)) * 100 + newStreak * 50
      scoreRef.current = sc
      setScore(sc)
      recordBest(sc)
      setPhase('won')
      clearGame(saveId(lang))
    } else if (newGuesses.length >= MAX_GUESSES) {
      setStreak(0)
      saveNum(STREAK_KEY, 0)
      setPhase('lost')
      clearGame(saveId(lang))
    }
  }, [phase, current, dictSet, t, target, guesses, streak, hintUsed, lang, recordBest])

  const useHint = useCallback(() => {
    if (hintLoading || hint) return
    setHintLoading(true)
    void fetchHint(lang, target).then((def) => {
      setHintLoading(false)
      if (def) {
        setHint(def)
        setHintUsed(true)
      } else {
        flashError(t('games.wordguess.hintNone'))
      }
    })
  }, [hintLoading, hint, lang, target, t])

  useEffect(() => {
    if (phase !== 'playing' || pendingSave) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') submit()
      else if (e.key === 'Backspace') backspace()
      else {
        const k = e.key.toUpperCase()
        if (k.length === 1 && keySet.has(k)) addLetter(k)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, submit, backspace, addLetter, keySet, pendingSave])

  // Post-game vocab reveal: target word's learn-lang translation on corpus hit.
  useEffect(() => {
    setReveal(null)
    if (phase === 'playing' || !learnLang || !target) return
    let live = true
    void lookup(target, lang, learnLang).then((r) => {
      if (live && r) setReveal({ from: r.from, to: r.to })
    })
    return () => {
      live = false
    }
  }, [phase, target, lang, learnLang])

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
              onClick={() => setShowRules(true)}
              aria-label={t('games.wordguess.rulesTitle')}
              title={t('games.wordguess.rulesTitle')}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <HelpCircle size={18} />
            </button>
            <button
              type="button"
              onClick={useHint}
              disabled={hintLoading || hint !== null}
              aria-label={t('games.wordguess.hint')}
              title={t('games.wordguess.hint')}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-amber-600 transition hover:bg-amber-500/10 disabled:opacity-50 dark:text-amber-400"
            >
              <Lightbulb size={18} />
            </button>
            <button
              type="button"
              onClick={() => setShowLeaderboard(true)}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-500/10 dark:text-sky-300"
            >
              <Trophy size={15} />
              {t('games.wordguess.highScores')}
            </button>
          </div>
        </div>

        <div className="mb-3 flex items-center justify-between text-sm">
          <span className="font-semibold">
            {t('games.wordguess.streak')}: {streak}
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            {t('games.wordguess.best')}: {best}
          </span>
        </div>

        <div className="relative mx-auto w-full max-w-[420px]">
          <GuessGrid guesses={guesses} states={states} current={current} errorRow={error !== null} />
          <ResumePrompt
            open={pendingSave !== null}
            onResume={() => pendingSave && resumeSave(pendingSave)}
            onNew={discardSave}
          />
          {error && (
            <p className="mt-2 text-center text-sm font-medium text-red-500">{error}</p>
          )}
          {hintLoading && (
            <p className="mt-2 text-center text-sm text-amber-600 dark:text-amber-400">
              {t('games.wordguess.hintLoading')}
            </p>
          )}
          {hint && (
            <p className="mt-2 rounded-lg bg-amber-500/10 px-3 py-2 text-center text-sm text-amber-800 dark:text-amber-300">
              {hint}
            </p>
          )}
          <div className="mt-4">
            <Keyboard
              rows={keyRows}
              states={letterStates}
              onLetter={addLetter}
              onEnter={submit}
              onBackspace={backspace}
            />
          </div>

          <ResumePrompt
            open={pendingSave !== null}
            onResume={() => pendingSave && resumeSave(pendingSave)}
            onNew={discardSave}
          />

          {phase !== 'playing' && (
            <GameOverModal
              title={t(phase === 'won' ? 'games.wordguess.win' : 'games.wordguess.lose')}
              isNewBest={phase === 'won' && isNewBest}
              canSubmit={phase === 'won'}
              gameId="word-guess"
              submitting={submitting}
              submitted={submitted}
              defaultNickname={getNickname() ?? ''}
              onSubmit={handleSubmit}
              onPlayAgain={newGame}
              onShowLeaderboard={() => setShowLeaderboard(true)}
            >
              {phase === 'lost' && (
                <p className="text-sm text-slate-300">
                  {t('games.wordguess.theWordWas')}:{' '}
                  <span className="font-bold text-white">{target}</span>
                </p>
              )}
              {phase === 'won' && (
                <p className="text-sm text-slate-300">
                  {t('games.wordguess.score')}:{' '}
                  <span className="font-semibold text-white">{score}</span>
                </p>
              )}
              {reveal && learnLang && (
                <p className="flex items-center justify-center gap-2 text-sm text-slate-300">
                  {reveal.from} <span className="text-slate-500">→</span>{' '}
                  <span className="font-semibold text-sky-300">{reveal.to}</span>
                  <button
                    type="button"
                    onClick={() => speak(reveal.to, learnLang)}
                    aria-label={t('games.learn.speak')}
                    title={t('games.learn.speak')}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-sky-400 transition hover:bg-sky-500/10"
                  >
                    <Volume2 size={15} />
                  </button>
                </p>
              )}
            </GameOverModal>
          )}
        </div>

        <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
          {t('games.wordguess.instructions')}
        </p>
      </main>

      {showRules && <RulesModal onClose={() => setShowRules(false)} />}

      {showLeaderboard && (
        <LeaderboardModal
          gameId="word-guess"
          title={t('games.titles.word-guess.name')}
          onClose={() => setShowLeaderboard(false)}
        />
      )}
    </div>
  )
}
