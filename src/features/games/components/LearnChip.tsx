// Ambient vocab exposure on the hub home: one rotating word pair per visit.
// Learn target comes from the shared pref; pairs come from the generated
// corpus (pairs.json — lazy chunk, loaded once). Hidden pair area when the
// learn pref is Off or the UI-lang→learn-lang pair has no corpus coverage;
// the select itself always renders so the feature is discoverable.
import { useEffect, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { useTranslation } from '../../../i18n'
import LearnSelect from './LearnSelect'
import { advanceCursor, currentPair, learnLangsFor, loadPairs, useLearnLang } from '../services/learning'
import type { PairsFile } from '../services/learning'
import { speak } from '../games/lexicon/speech'

export default function LearnChip() {
  const { lang, t } = useTranslation()
  const [learn, setLearn] = useLearnLang()
  const [file, setFile] = useState<PairsFile | null>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    loadPairs()
      .then((f) => {
        setFile(f)
        advanceCursor() // this visit shows the current pair; next visit gets a fresh one
      })
      .catch(() => {})
  }, [])

  const learnLang = learn !== null && learn !== lang ? learn : null
  const options = file ? learnLangsFor(file, lang) : []
  const pair = file && learnLang ? currentPair(file, lang, learnLang) : null
  void tick // re-render trigger for cursor advances

  return (
    <div className="mb-6 flex justify-center">
      <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border border-slate-200 bg-white px-4 py-1.5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <LearnSelect id="hub-learn" learn={learnLang} options={options} onChange={setLearn} />
        {pair && learnLang && (
          <>
            <button
              type="button"
              onClick={() => {
                advanceCursor()
                setTick((x) => x + 1)
              }}
              aria-label={t('games.learn.next')}
              title={t('games.learn.next')}
              className="text-sm font-medium text-slate-700 transition hover:text-sky-700 dark:text-slate-200 dark:hover:text-sky-300"
            >
              {pair.from} <span className="text-slate-400">→</span>{' '}
              <span className="font-semibold text-sky-700 dark:text-sky-300">{pair.to}</span>
            </button>
            <button
              type="button"
              onClick={() => speak(pair.to, learnLang)}
              aria-label={t('games.learn.speak')}
              title={t('games.learn.speak')}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-sky-700 transition hover:bg-sky-500/10 dark:text-sky-300"
            >
              <Volume2 size={15} />
            </button>
          </>
        )}
      </div>
    </div>
  )
}
