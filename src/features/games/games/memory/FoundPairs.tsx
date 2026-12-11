import { Volume2 } from 'lucide-react'
import { useTranslation } from '../../../../i18n'

export interface FoundPair {
  target: string
  native: string
}

interface FoundPairsProps {
  pairs: FoundPair[]
  onSpeak: (text: string) => void
}

/** "Words learned" strip — matched translation pairs with TTS replay. */
export default function FoundPairs({ pairs, onSpeak }: FoundPairsProps) {
  const { t } = useTranslation()
  if (pairs.length === 0) return null
  return (
    <div className="mx-auto mt-4 w-full max-w-[480px] rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700">
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {t('games.memory.wordsFound')}
      </p>
      <ul className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        {pairs.map((p) => (
          <li
            key={`${p.target}-${p.native}`}
            className="flex items-center justify-between gap-2 py-0.5 text-sm"
          >
            <span className="truncate">
              <span className="font-semibold">{p.target}</span>
              <span className="text-slate-400 dark:text-slate-500"> — {p.native}</span>
            </span>
            <button
              type="button"
              onClick={() => onSpeak(p.target)}
              aria-label={`${t('games.memory.listen')}: ${p.target}`}
              className="shrink-0 rounded-md p-1 text-sky-700 transition hover:bg-sky-500/10 dark:text-sky-300"
            >
              <Volume2 size={14} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
