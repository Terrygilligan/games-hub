import { Play, Trophy, Volume2 } from 'lucide-react'
import { useTranslation } from '../../../../i18n'
import type { Lang } from '../../../../i18n'
import NicknameGate from '../../components/NicknameGate'
import { speak } from '../lexicon/speech'

interface VictoryModalProps {
  score: number
  win: boolean
  target: string
  isNewBest: boolean
  submitting: boolean
  submitted: boolean
  reveal?: { from: string; to: string } | null
  revealLang?: Lang | null
  defaultNickname: string
  onSubmit: (nickname: string) => void
  onPlayAgain: () => void
  onShowLeaderboard: () => void
}

export default function VictoryModal({
  score,
  win,
  target,
  isNewBest,
  submitting,
  submitted,
  reveal,
  revealLang,
  defaultNickname,
  onSubmit,
  onPlayAgain,
  onShowLeaderboard,
}: VictoryModalProps) {
  const { t } = useTranslation()

  return (
    <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-slate-950/80 p-6 backdrop-blur-sm">
      <div className="flex w-full max-w-xs flex-col items-center gap-3 text-center">
        <h2 className="text-2xl font-bold text-white">
          {t(win ? 'games.wordguess.win' : 'games.wordguess.lose')}
        </h2>
        {!win && (
          <p className="text-sm text-slate-300">
            {t('games.wordguess.theWordWas')}: <span className="font-bold text-white">{target}</span>
          </p>
        )}
        {win && (
          <p className="text-sm text-slate-300">
            {t('games.wordguess.score')}: <span className="font-semibold text-white">{score}</span>
          </p>
        )}
        {isNewBest && win && (
          <p className="text-sm font-semibold text-amber-400">{t('games.wordguess.newBest')}</p>
        )}
        {reveal && revealLang && (
          <p className="flex items-center justify-center gap-2 text-sm text-slate-300">
            {reveal.from} <span className="text-slate-500">→</span>{' '}
            <span className="font-semibold text-sky-300">{reveal.to}</span>
            <button
              type="button"
              onClick={() => speak(reveal.to, revealLang)}
              aria-label={t('games.learn.speak')}
              title={t('games.learn.speak')}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-sky-400 transition hover:bg-sky-500/10"
            >
              <Volume2 size={15} />
            </button>
          </p>
        )}

        {win && !submitted && (
          <>
            <NicknameGate
              gameId="word-guess"
              defaultNickname={defaultNickname}
              submitting={submitting}
              submitLabel={t('games.wordguess.submitScore')}
              submittingLabel={t('games.wordguess.submitting')}
              onSubmit={onSubmit}
            />
          </>
        )}
        {submitted && (
          <p className="text-sm font-medium text-emerald-400">{t('games.scores.submitted')}</p>
        )}

        <button
          type="button"
          onClick={onPlayAgain}
          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-slate-200 text-sm font-medium text-slate-900 transition hover:bg-white"
        >
          <Play size={15} />
          {t('games.wordguess.playAgain')}
        </button>
        <button
          type="button"
          onClick={onShowLeaderboard}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-400 transition hover:text-sky-300"
        >
          <Trophy size={14} />
          {t('games.wordguess.highScores')}
        </button>
      </div>
    </div>
  )
}
