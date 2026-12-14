// Gate quiz — 6 multiple-choice questions from a Learn topic's own data.
// Score LEARN_GATE/LEARN_GATE to pass (unlocks the next topic); fail shows a
// no-shame retry with reshuffled questions. Overlay follows LeaderboardModal
// conventions; audio prompts reuse speak() so prompts voice the real clips.
import { useEffect, useMemo, useState } from 'react'
import { Check, Volume2, X } from 'lucide-react'
import { useTranslation } from '../../../i18n'
import type { Lang } from '../../../i18n'
import type { LearnTopic } from '../services/learning'
import { LEARN_GATE } from '../services/learning'
import { speak, stopSpeaking } from '../games/lexicon/speech'
import { buildQuiz } from './quizData'

interface QuizModalProps {
  topic: LearnTopic
  uiLang: Lang
  nextTopicTitle?: string // shown on the pass screen; absent on last topic
  onPass: () => void
  onClose: () => void
}

export default function QuizModal({ topic, uiLang, nextTopicTitle, onPass, onClose }: QuizModalProps) {
  const { t } = useTranslation()
  const [run, setRun] = useState(0)
  const questions = useMemo(() => buildQuiz(topic, uiLang), [topic, uiLang, run]) // eslint-disable-line react-hooks/exhaustive-deps
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const done = idx >= questions.length

  const q = done ? null : questions[idx]!

  useEffect(() => {
    if (q?.speakPrompt) speak(q.speakPrompt, 'bg')
    return () => stopSpeaking()
  }, [idx, run]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => stopSpeaking(), [])

  const pick = (i: number) => {
    if (picked !== null || !q) return
    setPicked(i)
    if (i === q.answer) setScore((s) => s + 1)
    if (q.speakAnswer) speak(q.speakAnswer, 'bg')
    else if (q.speakPrompt) speak(q.speakPrompt, 'bg')
    window.setTimeout(() => {
      setPicked(null)
      setIdx((v) => v + 1)
    }, 950)
  }

  const retry = () => {
    setRun((r) => r + 1)
    setIdx(0)
    setPicked(null)
    setScore(0)
  }

  const passed = done && score >= LEARN_GATE
  const label =
    q?.kind === 'letter'
      ? t('games.learn.whichLetter')
      : q?.kind === 'conjugate'
        ? t('games.learn.conjugateWith', { verb: q.prompt, person: q.sub ?? '' })
        : t('games.learn.whichMeaning')

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {done ? t(`games.learn.${passed ? 'quizPassed' : 'quizFailed'}`) : t('games.learn.questionOf', { n: idx + 1, total: questions.length })}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('games.learn.closeQuiz')}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-200 dark:hover:bg-slate-800"
          >
            <X size={20} />
          </button>
        </div>

        {!done && q && (
          <>
            <div className="mb-4 flex gap-1.5">
              {questions.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 flex-1 rounded-full ${
                    i < idx ? 'bg-emerald-500' : i === idx ? 'bg-sky-500' : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                />
              ))}
            </div>
            <p className="mb-2 text-sm text-slate-500 dark:text-slate-400">{label}</p>
            <button
              type="button"
              onClick={() => q.speakPrompt && speak(q.speakPrompt, 'bg')}
              className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-4 text-xl font-bold dark:border-sky-800 dark:bg-sky-950/40"
            >
              {q.kind === 'conjugate' ? `${q.prompt} + ${q.sub}` : q.prompt}
              {q.speakPrompt && <Volume2 size={18} className="text-sky-600 dark:text-sky-400" />}
            </button>
            <div className="flex flex-col gap-2">
              {q.options.map((opt, i) => {
                const state =
                  picked === null
                    ? 'border-slate-200 hover:border-sky-400 hover:bg-sky-50 dark:border-slate-700 dark:hover:bg-slate-800'
                    : i === q.answer
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                      : i === picked
                        ? 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                        : 'border-slate-200 opacity-50 dark:border-slate-700'
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => pick(i)}
                    className={`rounded-xl border px-4 py-2.5 text-left font-medium transition ${state}`}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>
          </>
        )}

        {done && (
          <div className="text-center">
            <p
              className={`mb-1 flex items-center justify-center gap-2 text-2xl font-black ${
                passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {passed && <Check size={26} />}
              {score}/{questions.length}
            </p>
            <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">
              {passed
                ? nextTopicTitle
                  ? t('games.learn.quizPassNext', { topic: nextTopicTitle })
                  : t('games.learn.quizPassDone')
                : t('games.learn.quizFail')}
            </p>
            <div className="flex justify-center gap-2">
              {passed ? (
                <button
                  type="button"
                  onClick={onPass}
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 font-semibold text-white transition hover:bg-emerald-500"
                >
                  {t('games.learn.quizContinue')}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={retry}
                    className="rounded-xl bg-sky-600 px-5 py-2.5 font-semibold text-white transition hover:bg-sky-500"
                  >
                    {t('games.learn.tryAgain')}
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-slate-300 px-5 py-2.5 font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {t('games.learn.closeQuiz')}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
