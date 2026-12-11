import { Play, RotateCcw } from 'lucide-react'
import { useTranslation } from '../../../i18n'

type Props = {
  open: boolean
  onResume: () => void
  onNew: () => void
}

/** Opaque in-box cover shown when a saved run exists — resume it or start fresh. */
export default function ResumePrompt({ open, onResume, onNew }: Props) {
  const { t } = useTranslation()
  if (!open) return null
  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-slate-950/95 px-6 text-center">
      <p className="text-lg font-semibold text-white">{t('games.resume.title')}</p>
      <p className="max-w-xs text-sm text-slate-300">{t('games.resume.body')}</p>
      <div className="mt-2 flex w-full max-w-xs flex-col gap-2">
        <button
          type="button"
          autoFocus
          onClick={onResume}
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-sky-700 text-sm font-semibold text-white transition hover:bg-sky-600"
        >
          <Play size={15} />
          {t('games.resume.resume')}
        </button>
        <button
          type="button"
          onClick={onNew}
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-slate-700 text-sm font-medium text-white transition hover:bg-slate-600"
        >
          <RotateCcw size={15} />
          {t('games.resume.newGame')}
        </button>
      </div>
    </div>
  )
}
