// Clue chips under the grid. Standalone shows the hidden words; learner mode
// shows uiLang clues that reveal their learnLang target + speaker once found.
import { Volume2 } from 'lucide-react'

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

export default function WordList({ items, found, learner, onSpeak }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {items.map((it) => {
        const done = found.has(it.id)
        const content =
          learner && done ? (
            <>
              {it.clue} <span className="text-emerald-600 dark:text-emerald-400">→</span>{' '}
              <span className="font-semibold">{it.target}</span>
            </>
          ) : (
            it.clue
          )
        return (
          <button
            key={it.id}
            type="button"
            onClick={() => done && learner && onSpeak?.(it)}
            disabled={!done || !learner}
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm transition ${
              done
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            } ${learner && done ? 'cursor-pointer hover:bg-emerald-500/20' : 'cursor-default'}`}
          >
            {content}
            {learner && done && <Volume2 size={13} />}
          </button>
        )
      })}
    </div>
  )
}
