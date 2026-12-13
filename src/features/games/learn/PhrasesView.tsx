import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check, Volume2 } from 'lucide-react'
import { useTranslation } from '../../../i18n'
import { speak } from '../games/lexicon/speech'
import { useLearnedSet } from '../services/learning'
import { PHRASE_GROUPS, PHRASES_COUNT } from './phrasesData'

// /learn/phrases — survival phrases by theme. The bg phrase shows; the
// UI-language gloss hides behind tap-to-reveal (recall-first). Speaker icon
// = TTS only, row tap = reveal + speak, ✓ = learned mark.
export default function PhrasesView() {
  const { t, lang: uiLang } = useTranslation()
  const learned = useLearnedSet('phrases')
  const [revealed, setRevealed] = useState<Set<string>>(new Set())

  const tapRow = (en: string, bg?: string) => {
    setRevealed((prev) => {
      const next = new Set(prev)
      if (next.has(en)) next.delete(en)
      else next.add(en)
      return next
    })
    if (bg) speak(bg, 'bg')
  }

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
          {t('games.learn.phrases')}
          <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-xs font-semibold text-sky-700 dark:text-sky-300">
            {t('games.alphabet.learnedCount', { done: learned.count, total: PHRASES_COUNT })}
          </span>
        </h1>
        <p className="mb-6 text-center text-sm text-slate-500 dark:text-slate-400">
          {t('games.learn.tapToReveal')}
        </p>

        {PHRASE_GROUPS.map(({ key, file }) => (
          <section key={key} className="mb-6">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {t(`games.learn.${key}`)}
            </h2>
            <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
              {Object.entries(file.pairs).map(([en, e], i) => {
                const bg = e.bg as string | undefined
                const gloss = (e[uiLang] as string | undefined) ?? en
                const shown = revealed.has(en)
                return (
                  <div
                    key={en}
                    className={`flex items-center gap-2 px-3 py-2.5 text-sm ${
                      i % 2 ? 'bg-slate-50 dark:bg-slate-900/60' : 'bg-white dark:bg-slate-900'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => tapRow(en, bg)}
                      className="flex flex-1 flex-col items-start gap-0.5 text-left"
                    >
                      <span className="font-semibold text-sky-700 dark:text-sky-300">{bg}</span>
                      <span
                        className={`transition ${
                          shown
                            ? 'text-slate-600 dark:text-slate-300'
                            : 'select-none text-transparent blur-[5px]'
                        }`}
                      >
                        {gloss}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => bg && speak(bg, 'bg')}
                      aria-label={t('games.learn.speak')}
                      title={t('games.learn.speak')}
                      className="shrink-0 text-slate-400 transition hover:text-sky-500"
                    >
                      <Volume2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => learned.toggle(en)}
                      aria-label={t('games.alphabet.markLearned')}
                      title={t('games.alphabet.markLearned')}
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition ${
                        learned.has(en)
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : 'border-slate-300 text-transparent hover:border-emerald-400 dark:border-slate-600'
                      }`}
                    >
                      <Check size={13} />
                    </button>
                  </div>
                )
              })}
            </div>
          </section>
        ))}
      </main>
    </div>
  )
}
