// Question banks for the Learn-topic gate quiz — built at runtime from the
// same data the pages render (no new content). 6 questions per run, 4
// options each; distractors are sampled from the same group so they're
// plausible (preposition answers compete with prepositions, not pronouns).
import type { Lang } from '../../../i18n'
import type { LearnTopic, PairEntry } from '../services/learning'
import { LEARN_GATE } from '../services/learning'
import { BG_ALPHABET } from '../games/alphabet/alphabetData'
import { SMALL_WORD_GROUPS } from './smallWordsData'
import { PHRASE_GROUPS } from './phrasesData'
import { VERBS } from './verbsData'

export interface QuizQuestion {
  kind: 'meaning' | 'letter' | 'conjugate'
  prompt: string // the big display string
  sub?: string // second line (e.g. the person for conjugate)
  speakPrompt?: string // auto-spoken when the question shows
  speakAnswer?: string // spoken after answering (reinforcement)
  options: string[]
  answer: number
}

const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

const glossOf = (enKey: string, e: PairEntry, uiLang: string): string =>
  uiLang === 'en' ? enKey : uiLang === 'en-us' ? ((e.enUs as string) ?? enKey) : ((e[uiLang] as string) ?? enKey)

const mcq = (
  q: Omit<QuizQuestion, 'options' | 'answer'>,
  correct: string,
  pool: string[],
): QuizQuestion => {
  const distractors = shuffle([...new Set(pool.filter((o) => o !== correct))]).slice(0, 3)
  const options = shuffle([correct, ...distractors])
  return { ...q, options, answer: options.indexOf(correct) }
}

const alphabetQuiz = (): QuizQuestion[] =>
  shuffle(BG_ALPHABET).slice(0, LEARN_GATE).map((l) =>
    mcq(
      { kind: 'letter', prompt: l.word, speakPrompt: l.word },
      l.upper,
      BG_ALPHABET.map((x) => x.upper),
    ),
  )

const pairsQuiz = (
  groups: { file: { pairs: Record<string, PairEntry> } }[],
  uiLang: Lang,
): QuizQuestion[] => {
  const items = groups.flatMap((g) =>
    Object.entries(g.file.pairs).map(([en, e]) => ({
      en,
      e,
      pool: Object.values(g.file.pairs).map((x) => glossOf(en, x, uiLang)),
    })),
  )
  return shuffle(items)
    .slice(0, LEARN_GATE)
    .map((it) => {
      const bg = it.e.bg as string
      return mcq(
        { kind: 'meaning', prompt: bg, speakPrompt: bg },
        glossOf(it.en, it.e, uiLang),
        it.pool,
      )
    })
}

const P3 = 'той · тя · то'

const verbsQuiz = (): QuizQuestion[] => {
  const rows = VERBS.flatMap((v) => v.forms.map((f) => ({ inf: v.inf, person: f.person, form: f.form })))
  const allForms = [...new Set(rows.map((r) => r.form))]
  return shuffle(rows)
    .slice(0, LEARN_GATE)
    .map((r) => {
      const sameVerb = VERBS.find((v) => v.inf === r.inf)!.forms.map((f) => f.form)
      const pool = [...sameVerb.filter((f) => f !== r.form), ...allForms]
      const short = r.person === P3 ? 'той' : r.person
      return mcq(
        {
          kind: 'conjugate',
          prompt: r.inf,
          sub: r.person,
          speakAnswer: `${short} ${r.form}`,
        },
        r.form,
        pool,
      )
    })
}

export const buildQuiz = (topic: LearnTopic, uiLang: Lang): QuizQuestion[] => {
  switch (topic) {
    case 'alphabet':
      return alphabetQuiz()
    case 'small-words':
      return pairsQuiz(SMALL_WORD_GROUPS, uiLang)
    case 'phrases':
      return pairsQuiz(PHRASE_GROUPS, uiLang)
    case 'verbs':
      return verbsQuiz()
  }
}
