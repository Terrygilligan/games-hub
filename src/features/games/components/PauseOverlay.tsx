import { Pause } from 'lucide-react'
import { useTranslation } from '../../../i18n'

type Props = {
  open: boolean
  onResume: () => void
}

/** Opaque cover that hides the game board while paused — tap anywhere to resume. */
export default function PauseOverlay({ open, onResume }: Props) {
  const { t } = useTranslation()
  if (!open) return null
  return (
    <button
      type="button"
      onClick={onResume}
      aria-label={t('games.pause.resume')}
      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 rounded-2xl bg-slate-950/95 text-center"
    >
      <Pause size={28} className="text-white" />
      <span className="text-lg font-semibold text-white">{t('games.pause.paused')}</span>
      <span className="text-sm text-slate-300">{t('games.pause.tapToResume')}</span>
    </button>
  )
}
