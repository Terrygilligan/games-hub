import { useCallback, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ChevronLeft, Lock, RotateCcw, Star, Trophy } from 'lucide-react'
import { useTranslation } from '../../../../i18n'
import { getNickname, getPlayerId, setNickname } from '../../services/playerIdentity'
import { submitScore } from '../../services/leaderboardService'
import LeaderboardModal from '../../components/LeaderboardModal'
import NicknameGate from '../../components/NicknameGate'
import KeyboardView from './KeyboardView'
import {
  COURSES,
  LAYOUTS,
  buildDrill,
  flatLessons,
  isUnlocked,
  lessonLabel,
  loadProgress,
  saveLesson,
  starCount,
  totalStars,
} from './course'
import type { FlatLesson, LayoutId, LessonProgress } from './course'

interface Props {
  layoutId: LayoutId
}

export default function TypingCourse({ layoutId }: Props) {
  const { t } = useTranslation()
  const stages = COURSES[layoutId]
  const layout = LAYOUTS[layoutId]
  const flat = useMemo(() => flatLessons(stages), [stages])
  const boardId = `typing-course${layoutId === 'bg' ? '-bg' : ''}`

  const [view, setView] = useState<'map' | 'lesson'>('map')
  const [progress, setProgress] = useState<Record<number, LessonProgress>>(() => loadProgress(layoutId))
  const [current, setCurrent] = useState<FlatLesson | null>(null)

  const [drill, setDrill] = useState('')
  const [entry, setEntry] = useState('')
  const [typed, setTyped] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [done, setDone] = useState(false)
  const [result, setResult] = useState<LessonProgress | null>(null)
  const startAtRef = useRef<number | null>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [showLeaderboard, setShowLeaderboard] = useState(false)

  const minutes = () => (performance.now() - (startAtRef.current ?? performance.now())) / 60000
  const liveWpm = typed === 0 ? 0 : Math.max(0, Math.round(typed / 5 / Math.max(minutes(), 0.01)))
  const liveAcc = typed === 0 ? 1 : correct / typed

  const openLesson = useCallback(
    (fl: FlatLesson) => {
      setCurrent(fl)
      setDrill(buildDrill(layoutId, fl))
      setEntry('')
      setTyped(0)
      setCorrect(0)
      setDone(false)
      setResult(null)
      startAtRef.current = null
      setView('lesson')
      window.setTimeout(() => inputRef.current?.focus(), 0)
    },
    [layoutId],
  )

  const handleChange = useCallback(
    (value: string) => {
      if (done) return
      if (startAtRef.current === null) startAtRef.current = performance.now()
      let t = typed
      let c = correct
      if (value.length > entry.length) {
        for (let i = entry.length; i < value.length; i++) {
          t += 1
          if (value[i] === drill[i]) c += 1
        }
        setTyped(t)
        setCorrect(c)
      }
      setEntry(value)
      if (value.length >= drill.length && current) {
        const w = Math.round(t / 5 / Math.max(minutes(), 0.01))
        const a = t === 0 ? 0 : c / t
        const stars = starCount(a, w, current.stage)
        const rec = { stars, wpm: w, acc: Math.round(a * 100) / 100 }
        setProgress(saveLesson(layoutId, current.globalIdx, rec))
        setResult(rec)
        setDone(true)
      }
    },
    [correct, current, done, drill, entry.length, layoutId, typed],
  )

  const handleSubmit = async (nickname: string) => {
    const name = nickname.trim()
    if (!name || submitting) return
    setSubmitting(true)
    setNickname(name)
    const ok = await submitScore({
      gameId: boardId,
      playerId: getPlayerId(),
      nickname: name,
      score: totalStars(progress),
    })
    setSubmitting(false)
    if (ok) setSubmitted(true)
  }

  const stars = totalStars(progress)
  const maxStars = flat.length * 3
  const nextFl = current ? flat[current.globalIdx + 1] : null

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:px-8">
        <div className="mb-4 flex items-center justify-between">
          {view === 'map' ? (
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            >
              <ArrowLeft size={16} />
              {t('games.actions.backToHub')}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setView('map')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            >
              <ChevronLeft size={16} />
              {t('games.course.backToCourse')}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowLeaderboard(true)}
            aria-label={t('games.course.highScores')}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-500/10 dark:text-sky-300"
          >
            <Trophy size={15} />
            <span className="hidden sm:inline">{t('games.course.highScores')}</span>
          </button>
        </div>

        {view === 'map' ? (
          <>
            <p className="mb-2 text-sm text-slate-500 dark:text-slate-400">
              {t(`games.course.note.${layoutId}`)}
            </p>
            <div className="mb-5 flex items-center gap-3 rounded-2xl bg-slate-100 p-4 dark:bg-slate-900">
              <div className="flex-1">
                <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
                  <span>{t('games.course.progress')}</span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {stars}/{maxStars} {t('games.course.stars')}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-300 dark:bg-slate-700">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all"
                    style={{ width: `${(stars / maxStars) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {stages.map((stage, si) => (
                <section key={stage.id} className="rounded-2xl bg-slate-100 p-4 dark:bg-slate-900">
                  <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                    {si + 1}. {t(`games.course.stages.${stage.id}`)}
                  </h2>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {stage.lessons.map((lesson, li) => {
                      const fl = flat.find((f) => f.stageIdx === si && f.lessonIdx === li)
                      if (!fl) return null
                      const rec = progress[fl.globalIdx]
                      const open = isUnlocked(progress, fl.globalIdx)
                      return (
                        <button
                          key={li}
                          type="button"
                          disabled={!open}
                          onClick={() => openLesson(fl)}
                          className={`flex h-16 flex-col items-center justify-center rounded-xl border text-sm font-bold transition ${
                            open
                              ? 'border-sky-500/40 bg-white text-slate-800 hover:border-sky-500 hover:bg-sky-500/10 dark:bg-slate-800 dark:text-slate-100'
                              : 'cursor-not-allowed border-slate-300/60 bg-slate-200/60 text-slate-400 dark:border-slate-700 dark:bg-slate-800/40'
                          }`}
                        >
                          {open ? (
                            <>
                              <span className="text-base">{lessonLabel(layoutId, lesson)}</span>
                              <span className="mt-0.5 flex gap-0.5">
                                {[0, 1, 2].map((s) => (
                                  <Star
                                    key={s}
                                    size={11}
                                    className={
                                      (rec?.stars ?? 0) > s
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-slate-400'
                                    }
                                  />
                                ))}
                              </span>
                            </>
                          ) : (
                            <Lock size={16} />
                          )}
                        </button>
                      )
                    })}
                  </div>
                </section>
              ))}
            </div>

            {stars > 0 && (
              <div className="mt-5 rounded-2xl bg-slate-100 p-4 dark:bg-slate-900">
                <p className="mb-3 text-center text-sm text-slate-500 dark:text-slate-400">
                  {t('games.course.submitHint')}
                </p>
                {submitted ? (
                  <p className="text-center text-sm font-medium text-emerald-500">
                    {t('games.scores.submitted')}
                  </p>
                ) : (
                  <NicknameGate
                    gameId={boardId}
                    defaultNickname={getNickname() ?? ''}
                    submitting={submitting}
                    submitLabel={t('games.course.submitProgress')}
                    submittingLabel={t('games.course.submitting')}
                    onSubmit={handleSubmit}
                  />
                )}
              </div>
            )}
          </>
        ) : current ? (
          <div className="relative">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="font-semibold">
                {t(`games.course.stages.${current.stage.id}`)} · {t('games.course.lesson')}{' '}
                {current.lessonIdx + 1}
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                {t('games.typing.wpm')}: {liveWpm} · {t('games.typing.accuracy')}:{' '}
                {Math.round(liveAcc * 100)}%
              </span>
            </div>

            <div className="rounded-2xl bg-slate-100 p-5 dark:bg-slate-900">
              <p className="mb-4 break-words font-mono text-xl leading-relaxed tracking-wide">
                {drill.split('').map((ch, i) => (
                  <span
                    key={i}
                    className={
                      i >= entry.length
                        ? 'text-slate-400'
                        : entry[i] === ch
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-red-500 underline decoration-red-400'
                    }
                  >
                    {ch}
                  </span>
                ))}
              </p>
              <textarea
                ref={inputRef}
                value={entry}
                onChange={(e) => handleChange(e.target.value)}
                rows={2}
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
                aria-label={t('games.course.typeHere')}
                className="w-full resize-none rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div className="mt-4">
              <KeyboardView layout={layout} nextChar={done ? null : drill[entry.length] ?? null} />
            </div>

            {done && result && (
              <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-slate-950/80 p-6 backdrop-blur-sm">
                <div className="flex w-full max-w-xs flex-col items-center gap-3 text-center">
                  <h2 className="text-2xl font-bold text-white">{t('games.course.finished')}</h2>
                  <div className="flex gap-1">
                    {[0, 1, 2].map((s) => (
                      <Star
                        key={s}
                        size={28}
                        className={
                          result.stars > s ? 'fill-amber-400 text-amber-400' : 'text-slate-500'
                        }
                      />
                    ))}
                  </div>
                  <p className="text-sm text-slate-300">
                    {t('games.typing.wpm')}: <span className="font-semibold text-white">{result.wpm}</span>
                    {' · '}
                    {t('games.typing.accuracy')}:{' '}
                    <span className="font-semibold text-white">{Math.round(result.acc * 100)}%</span>
                  </p>
                  {result.stars === 0 && (
                    <p className="text-xs text-amber-400">{t('games.course.passNeed')}</p>
                  )}
                  <button
                    type="button"
                    onClick={() => openLesson(current)}
                    className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-slate-200 text-sm font-medium text-slate-900 transition hover:bg-white"
                  >
                    <RotateCcw size={15} />
                    {t('games.course.retry')}
                  </button>
                  {nextFl && result.stars > 0 && (
                    <button
                      type="button"
                      onClick={() => openLesson(nextFl)}
                      className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-sky-700 text-sm font-medium text-white transition hover:bg-sky-600"
                    >
                      {t('games.course.nextLesson')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setView('map')}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-400 transition hover:text-sky-300"
                  >
                    {t('games.course.backToCourse')}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </main>

      {showLeaderboard && (
        <LeaderboardModal
          gameId={boardId}
          title={t(`games.titles.${boardId}.name`)}
          onClose={() => setShowLeaderboard(false)}
        />
      )}
    </div>
  )
}
