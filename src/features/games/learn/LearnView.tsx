import { Link } from 'react-router-dom'
import { ArrowLeft, Check, Lock } from 'lucide-react'
import { useTranslation } from '../../../i18n'
import { isUnlocked, learnedCount, neededToUnlock } from '../services/learning'
import type { LearnTopic } from '../services/learning'
import { BG_ALPHABET } from '../games/alphabet/alphabetData'
import { SMALL_WORDS_COUNT } from './smallWordsData'
import { PHRASES_COUNT } from './phrasesData'
import { VERBS_COUNT } from './verbsData'

interface LearnTopicCard {
  topic: LearnTopic
  titleKey: string
  descKey: string
  route?: string
  total?: number
}

// Ordered — each topic unlocks once the previous has ≥ LEARN_GATE learned
// marks ("get a 6 before moving on"). Routes appear as pages ship.
const TOPICS: LearnTopicCard[] = [
  {
    topic: 'alphabet',
    titleKey: 'games.titles.alphabet.name',
    descKey: 'games.titles.alphabet.description',
    route: '/games/alphabet',
    total: BG_ALPHABET.length,
  },
  {
    topic: 'small-words',
    titleKey: 'games.learn.smallWords',
    descKey: 'games.learn.smallWordsDesc',
    route: '/learn/small-words',
    total: SMALL_WORDS_COUNT,
  },
  {
    topic: 'phrases',
    titleKey: 'games.learn.phrases',
    descKey: 'games.learn.phrasesDesc',
    route: '/learn/phrases',
    total: PHRASES_COUNT,
  },
  {
    topic: 'verbs',
    titleKey: 'games.learn.verbs',
    descKey: 'games.learn.verbsDesc',
    route: '/learn/verbs',
    total: VERBS_COUNT,
  },
]

export default function LearnView() {
  const { t } = useTranslation()

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:px-8">
        <div className="mb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <ArrowLeft size={16} />
            {t('games.actions.backToHub')}
          </Link>
        </div>

        <h1 className="mb-6 text-center text-xl font-bold tracking-tight">
          {t('games.learn.sectionTitle')}
        </h1>

        <div className="flex flex-col gap-3">
          {TOPICS.map(({ topic, titleKey, descKey, route, total }) => {
            const done = learnedCount(topic)
            const needed = neededToUnlock(topic)
            const unlocked = isUnlocked(topic)
            const inner = (
              <>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-semibold">{t(titleKey)}</h2>
                  {route && unlocked ? (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      <Check size={12} />
                      {done}
                      {total ? `/${total}` : ''}
                    </span>
                  ) : route ? (
                    <span className="flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                      <Lock size={11} />
                      {t('games.learn.learnMore', { n: needed })}
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded-full bg-slate-500/10 px-2.5 py-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {unlocked ? t('games.learn.comingSoon') : <><Lock size={11} />{t('games.learn.learnMore', { n: needed })}</>}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t(descKey)}</p>
              </>
            )
            const cls = `block rounded-2xl border px-4 py-4 transition ${
              route && unlocked
                ? 'border-slate-200 bg-white hover:border-sky-400 hover:bg-sky-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800'
                : 'border-slate-200 bg-slate-50 opacity-70 dark:border-slate-800 dark:bg-slate-900/50'
            }`
            return route && unlocked ? (
              <Link key={topic} to={route} className={cls}>
                {inner}
              </Link>
            ) : (
              <div key={topic} className={cls} aria-disabled="true">
                {inner}
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}
