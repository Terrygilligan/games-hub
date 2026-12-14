// Completion modal. Standalone: score + nickname submit + leaderboard, same
// as every other game. Learner: relaxed recap of clue→target pairs with
// replay-speech — no scoring, no submit (no competition whilst learning).
import { Play, Trophy, Volume2 } from 'lucide-react'
import { useTranslation } from '../../../../i18n'
import NicknameGate from '../../components/NicknameGate'
import type { WordItem } from './WordList'

export const formatTime = (s: number): string =>
  `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

interface VictoryModalProps {
  learner: boolean
  score: number
  elapsed: number
  pairs: WordItem[]
  isNewBest: boolean
  submitting: boolean
  submitted: boolean
  gameId: string
  defaultNickname: string
  onSubmit: (nickname: string) => void
  onPlayAgain: () => void
  onShowLeaderboard: () => void
  onSpeak: (item: WordItem) => void
}

export default function VictoryModal({
  learner,
  score,
  elapsed,
  pairs,
  isNewBest,
  submitting,
  submitted,
  gameId,
  defaultNickname,
  onSubmit,
  onPlayAgain,
  onShowLeaderboard,
  onSpeak,
}: VictoryModalProps) {
  const { t } = useTranslation()

  return (
    <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-slate-950/80 p-6 backdrop-blur-sm">
      <div className="flex w-full max-w-xs flex-col items-center gap-3 text-center">
        <h2 className="text-2xl font-bold text-white">{t('games.wordsearch.victory')}</h2>
        {learner ? (
          <>
            <div className="max-h-48 w-full overflow-y-auto rounded-xl bg-white/5 px-3 py-2 text-left text-sm">
              {pairs.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSpeak(p)}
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
              {t('games.wordsearch.finalScore')}: <span className="font-semibold text-white">{score}</span>
            </p>
            <p className="text-xs text-slate-400">
              {t('games.wordsearch.time')}: {formatTime(elapsed)}
            </p>
            {isNewBest && (
              <p className="text-sm font-semibold text-amber-400">{t('games.wordsearch.newBest')}</p>
            )}
            {!submitted && (
              <NicknameGate
                gameId={gameId}
                defaultNickname={defaultNickname}
                submitting={submitting}
                submitLabel={t('games.wordsearch.submitScore')}
                submittingLabel={t('games.wordsearch.submitting')}
                onSubmit={onSubmit}
              />
            )}
            {submitted && (
              <p className="text-sm font-medium text-emerald-400">{t('games.scores.submitted')}</p>
            )}
          </>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-sky-700 px-5 text-sm font-semibold text-white transition hover:bg-sky-600"
          >
            <Play size={15} />
            {t('games.wordsearch.playAgain')}
          </button>
          {!learner && (
            <button
              type="button"
              onClick={onShowLeaderboard}
              className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-slate-700 px-4 text-sm font-medium text-slate-200 transition hover:bg-slate-600"
            >
              <Trophy size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
