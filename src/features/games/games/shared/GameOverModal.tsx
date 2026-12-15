// Shared game-over/victory presentation — replaces the per-game *Modal copies.
// Skeleton: title → stats (children) → new-best → nickname submit →
// play-again + leaderboard link. Stats lines are passed as children so each
// game keeps its own metrics (time, moves, accuracy, pairs recap, …).
import type { ReactNode } from 'react'
import { Play, Trophy } from 'lucide-react'
import { useTranslation } from '../../../../i18n'
import NicknameGate from '../../components/NicknameGate'

interface GameOverModalProps {
  title: string
  isNewBest?: boolean
  newBestLabel?: string // override when "best" isn't points (minesweeper time)
  canSubmit?: boolean // default true — false hides the nickname gate entirely
  gameId: string // nickname-claim scope (the base game id, not the board id)
  submitting?: boolean
  submitted?: boolean
  defaultNickname?: string
  onSubmit?: (nickname: string) => void
  onPlayAgain: () => void
  onShowLeaderboard?: () => void // omit → trophy link hidden (learner modes)
  // 'overlay' floats over the board (default); 'inline' replaces the board
  // area — pass the aspect ratio via className (e.g. 'aspect-[4/3]').
  layout?: 'overlay' | 'inline'
  className?: string
  children?: ReactNode
}

export default function GameOverModal({
  title,
  isNewBest = false,
  newBestLabel,
  canSubmit = true,
  gameId,
  submitting = false,
  submitted = false,
  defaultNickname = '',
  onSubmit,
  onPlayAgain,
  onShowLeaderboard,
  layout = 'overlay',
  className = '',
  children,
}: GameOverModalProps) {
  const { t } = useTranslation()

  const wrapper =
    layout === 'overlay'
      ? 'absolute inset-0 flex items-center justify-center rounded-2xl bg-slate-950/80 p-6 backdrop-blur-sm'
      : 'flex w-full flex-col items-center justify-center rounded-2xl bg-slate-950 p-6 text-center'

  return (
    <div className={`${wrapper} ${className}`.trim()}>
      <div className="flex w-full max-w-xs flex-col items-center gap-3 text-center">
        <h2 className="text-2xl font-bold text-white">{title}</h2>
        {children}
        {isNewBest && (
          <p className="text-sm font-semibold text-amber-400">
            {newBestLabel ?? t('games.scores.newBest')}
          </p>
        )}

        {canSubmit && !submitted && onSubmit && (
          <NicknameGate
            gameId={gameId}
            defaultNickname={defaultNickname}
            submitting={submitting}
            submitLabel={t('games.scores.submit')}
            submittingLabel={t('games.scores.submitting')}
            onSubmit={onSubmit}
          />
        )}
        {canSubmit && submitted && (
          <p className="text-sm font-medium text-emerald-400">{t('games.scores.submitted')}</p>
        )}

        <button
          type="button"
          onClick={onPlayAgain}
          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-slate-200 text-sm font-medium text-slate-900 transition hover:bg-white"
        >
          <Play size={15} />
          {t('games.scores.playAgain')}
        </button>
        {onShowLeaderboard && (
          <button
            type="button"
            onClick={onShowLeaderboard}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-400 transition hover:text-sky-300"
          >
            <Trophy size={14} />
            {t('games.scores.highScores')}
          </button>
        )}
      </div>
    </div>
  )
}
