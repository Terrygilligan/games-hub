import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check, ChevronDown, Volume2 } from 'lucide-react'
import { useTranslation } from '../../../i18n'
import { speak } from '../games/lexicon/speech'
import { useLearnedSet } from '../services/learning'
import { VERBS, VERBS_COUNT } from './verbsData'

// /learn/verbs — top-10 present-tense conjugation tables, hand-authored.
// Card header = citation form + gloss; tap to expand the 6-person table.
// Row tap speaks "аз съм" (person + form); ✓ marks the whole verb learned.
export default function VerbsView() {
  const { t, lang: uiLang } = useTranslation()
  const learned = useLearnedSet('verbs')
  const [open, setOpen] = useState<Set<string>>(new Set([VERBS[0]!.inf]))

  const toggle = (inf: string) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(inf)) next.delete(inf)
      else next.add(inf)
      return next
    })

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:px-8">
        <div className="mb-4">
          <Link
            to="/learn"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <ArrowLeft size={16} />
            {t('games.learn.sectionTitle')}
          </Link>
        </div>

        <h1 className="mb-1 flex items-center justify-center gap-3 text-center text-xl font-bold tracking-tight">
          {t('games.learn.verbs')}
          <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-xs font-semibold text-sky-700 dark:text-sky-300">
            {t('games.alphabet.learnedCount', { done: learned.count, total: VERBS_COUNT })}
          </span>
        </h1>
        <p className="mb-6 text-center text-sm text-slate-500 dark:text-slate-400">
          {t('games.learn.verbsHint')}
        </p>

        <div className="flex flex-col gap-3">
          {VERBS.map((v) => {
            const expanded = open.has(v.inf)
            return (
              <div
                key={v.inf}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center gap-2 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggle(v.inf)}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <ChevronDown
                      size={16}
                      className={`shrink-0 text-slate-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
                    />
                    <span className="text-base font-bold text-sky-700 dark:text-sky-300">{v.inf}</span>
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      {v.gloss[uiLang] ?? v.gloss.en}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speak(v.inf, 'bg')}
                    aria-label={t('games.learn.speak')}
                    title={t('games.learn.speak')}
                    className="shrink-0 text-slate-400 transition hover:text-sky-500"
                  >
                    <Volume2 size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => learned.toggle(v.inf)}
                    aria-label={t('games.alphabet.markLearned')}
                    title={t('games.alphabet.markLearned')}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition ${
                      learned.has(v.inf)
                        ? 'border-emerald-500 bg-emerald-500 text-white'
                        : 'border-slate-300 text-transparent hover:border-emerald-400 dark:border-slate-600'
                    }`}
                  >
                    <Check size={13} />
                  </button>
                </div>
                {expanded && (
                  <div className="border-t border-slate-100 dark:border-slate-800">
                    {v.forms.map(({ person, form }, i) => (
                      <button
                        key={person}
                        type="button"
                        onClick={() => speak(`${person === 'той · тя · то' ? 'той' : person} ${form}`, 'bg')}
                        className={`flex w-full items-center gap-4 px-4 py-2 text-left text-sm transition hover:bg-sky-50 dark:hover:bg-slate-800 ${
                          i % 2 ? 'bg-slate-50 dark:bg-slate-900/60' : ''
                        }`}
                      >
                        <span className="w-20 shrink-0 text-slate-500 dark:text-slate-400">{person}</span>
                        <span className="font-semibold">{form}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}
