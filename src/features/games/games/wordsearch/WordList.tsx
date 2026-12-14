// Clue chips under the grid. Standalone shows the hidden words; learner mode
// shows uiLang clues. Learner interactions:
//  • tap an unfound clue → brief peek at the target + TTS (flashcard-style
//    hint — momentary, so the hunt still needs recall)
//  • found clues reveal clue→target permanently; tap re-speaks.
import { useEffect, useRef, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { useTranslation } from '../../../../i18n'

export interface WordItem {
  id: string
  clue: string // uiLang word (standalone: same as target)
  target: string // gridLang word as written (standalone: same as clue)
}

interface Props {
  items: WordItem[]
  found: ReadonlySet<string>
  learner: boolean
  onSpeak?: (item: WordItem) => void
}

const PEEK_MS = 2500

export default function WordList({ items, found, learner, onSpeak }: Props) {
  const { t } = useTranslation()
  const [peeked, setPeeked] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const peek = (it: WordItem) => {
    window.clearTimeout(timer.current)
    setPeeked(it.id)
    onSpeak?.(it)
    timer.current = window.setTimeout(() => setPeeked(null), PEEK_MS)
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {items.map((it) => {
        const done = found.has(it.id)
        const peeking = learner && !done && peeked === it.id
        const revealed = done || peeking
        return (
          <button
            key={it.id}
            type="button"
            onClick={() => learner && (done || peeking ? onSpeak?.(it) : peek(it))}
            disabled={!learner}
            title={learner && !done ? t('games.learn.tapToReveal') : undefined}
            aria-label={learner && !done ? `${it.clue} — ${t('games.learn.tapToReveal')}` : undefined}
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm transition ${
              done
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                : peeking
                  ? 'border-amber-500/50 bg-amber-500/15 text-amber-800 dark:text-amber-300'
                  : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            } ${learner ? 'cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800' : 'cursor-default'}`}
          >
            {learner && revealed ? (
              <>
                {it.clue} <span className="text-emerald-600 dark:text-emerald-400">→</span>{' '}
                <span className="font-semibold">{it.target}</span>
              </>
            ) : (
              it.clue
            )}
            {learner && done && <Volume2 size={13} />}
          </button>
        )
      })}
    </div>
  )
}
