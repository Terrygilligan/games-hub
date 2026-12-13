import type { PairsFile } from '../services/learning'
import pronounsJson from '../../../i18n/vocab/function-words-pronouns.json'
import prepositionsJson from '../../../i18n/vocab/function-words-prepositions.json'
import conjunctionsJson from '../../../i18n/vocab/function-words-conjunctions.json'

// The closed-class "glue words" — generated from shared-i18n's
// function-words-*.txt seeds via vocab-pairs.cjs. en is the pair key;
// bg is guaranteed (export requires it), other langs are best-effort.
export const SMALL_WORD_GROUPS: { key: string; file: PairsFile }[] = [
  { key: 'pronouns', file: pronounsJson as PairsFile },
  { key: 'prepositions', file: prepositionsJson as PairsFile },
  { key: 'conjunctions', file: conjunctionsJson as PairsFile },
]

export const SMALL_WORDS_COUNT = SMALL_WORD_GROUPS.reduce(
  (n, g) => n + Object.keys(g.file.pairs).length,
  0,
)
