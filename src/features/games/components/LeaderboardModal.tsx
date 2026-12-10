import { useEffect, useState } from 'react'
import { Send, Trophy, X } from 'lucide-react'
import type { LeaderboardEntry } from '../types'
import { fetchTopScores, submitScore } from '../services/leaderboardService'
import { getSubmittableScore } from '../services/personalBest'
import { getNickname, getPlayerId, setNickname } from '../services/playerIdentity'
import { useTranslation } from '../../../i18n'
import NicknameGate from './NicknameGate'
import ScoreBoard from './ScoreBoard'

interface LeaderboardModalProps {
  gameId: string
  title: string
  onClose: () => void
}

export default function LeaderboardModal({ gameId, title, onClose }: LeaderboardModalProps) {
  const { t } = useTranslation()
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [gateOpen, setGateOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<'idle' | 'ok' | 'fail'>('idle')
  // Board units: minesweeper converts stored seconds → normalized score.
  const submittable = getSubmittableScore(gameId)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    void fetchTopScores(gameId).then((scores) => {
      if (!cancelled) {
        setEntries(scores)
        setLoading(false)
      }
    })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      cancelled = true
      window.removeEventListener('keydown', onKey)
    }
  }, [gameId, onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t('games.scores.leaderboard')}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {t('games.scores.leaderboard')} · {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('games.actions.close')}
            title={t('games.actions.close')}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-200 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>
        {submittable !== null && (
          <div className="mb-3">
            <div className="flex flex-wrap items-center gap-2">
              <p className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                <Trophy size={12} />
                {t('games.scores.yourBest')}: {submittable.toLocaleString()}
              </p>
              {result !== 'ok' && !gateOpen && (
                <button
                  type="button"
                  aria-expanded="false"
                  aria-controls="retro-submit"
                  onClick={() => setGateOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700/10 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-700/20 dark:text-sky-400"
                >
                  <Send size={12} />
                  {t('games.scores.submitBest')}
                </button>
              )}
            </div>
            {result === 'ok' ? (
              <p role="status" className="mt-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                {t('games.scores.submitted')}
              </p>
            ) : (
              gateOpen && (
                <div id="retro-submit" className="mt-3 max-w-xs">
                  <NicknameGate
                    gameId={gameId}
                    defaultNickname={getNickname() ?? ''}
                    submitting={submitting}
                    submitLabel={t('games.scores.submit')}
                    submittingLabel={t('games.scores.submitting')}
                    onSubmit={(name) => {
                      setSubmitting(true)
                      setNickname(name)
                      void submitScore({
                        gameId,
                        playerId: getPlayerId(),
                        nickname: name,
                        score: submittable,
                      }).then((ok) => {
                        setSubmitting(false)
                        setResult(ok ? 'ok' : 'fail')
                        if (ok) setGateOpen(false)
                      })
                    }}
                  />
                  {result === 'fail' && (
                    <p role="status" className="mt-2 text-xs font-medium text-amber-600 dark:text-amber-400">
                      {t('games.scores.submitFailed')}
                    </p>
                  )}
                </div>
              )
            )}
          </div>
        )}
        <ScoreBoard entries={entries} loading={loading} />
      </div>
    </div>
  )
}
