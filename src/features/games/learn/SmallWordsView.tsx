import { Link } from 'react-router-dom'
import { ArrowLeft, Check, Volume2 } from 'lucide-react'
import { useTranslation } from '../../../i18n'
import { speak } from '../games/lexicon/speech'
import { useLearnedSet } from '../services/learning'
import { SMALL_WORD_GROUPS, SMALL_WORDS_COUNT } from './smallWordsData'

// /learn/small-words — the closed-class "glue words": pronouns, prepositions,
// conjunctions. Rows show bg → UI-lang gloss; tap row = TTS, ✓ = learned mark
// (counts toward the Phrases gate).
const GROUPS = SMALL_WORD_GROUPS

export default function SmallWordsView() {
  const { t, lang: uiLang } = useTranslation()
  const learned = useLearnedSet('small-words')
  const total = SMALL_WORDS_COUNT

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
          {t('games.learn.smallWords')}
          <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-xs font-semibold text-sky-700 dark:text-sky-300">
            {t('games.alphabet.learnedCount', { done: learned.count, total })}
          </span>
        </h1>
        <p className="mb-6 text-center text-sm text-slate-500 dark:text-slate-400">
          {t('games.learn.tapToHear')}
        </p>

        {GROUPS.map(({ key, file }) => (
          <section key={key} className="mb-6">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {t(`games.learn.${key}`)}
            </h2>
            <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
              {Object.entries(file.pairs).map(([en, e], i) => {
                const bg = e.bg as string | undefined
                const gloss = (e[uiLang] as string | undefined) ?? en
                return (
                  <div
                    key={en}
                    className={`flex items-center gap-2 px-3 py-2 text-sm ${
                      i % 2 ? 'bg-slate-50 dark:bg-slate-900/60' : 'bg-white dark:bg-slate-900'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => bg && speak(bg, 'bg')}
                      className="flex flex-1 items-center gap-3 text-left"
                    >
                      <span className="min-w-20 font-semibold text-sky-700 dark:text-sky-300">{bg}</span>
                      <span className="flex-1 text-slate-600 dark:text-slate-300">{gloss}</span>
                      <Volume2 size={14} className="shrink-0 text-slate-400" />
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
