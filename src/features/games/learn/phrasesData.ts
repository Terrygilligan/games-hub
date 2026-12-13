import type { PairsFile } from '../services/learning'
import greetingsJson from '../../../i18n/vocab/phrases-greetings.json'
import essentialsJson from '../../../i18n/vocab/phrases-essentials.json'
import foodJson from '../../../i18n/vocab/phrases-food.json'
import directionsJson from '../../../i18n/vocab/phrases-directions.json'
import shoppingJson from '../../../i18n/vocab/phrases-shopping.json'
import emergencyJson from '../../../i18n/vocab/phrases-emergency.json'

// Survival phrases by theme — generated from shared-i18n's phrases-*.txt
// seeds via vocab-pairs.cjs. en is the pair key; bg is guaranteed (export
// requires it), other langs are best-effort.
export const PHRASE_GROUPS: { key: string; file: PairsFile }[] = [
  { key: 'greetings', file: greetingsJson as PairsFile },
  { key: 'essentials', file: essentialsJson as PairsFile },
  { key: 'food', file: foodJson as PairsFile },
  { key: 'directions', file: directionsJson as PairsFile },
  { key: 'shopping', file: shoppingJson as PairsFile },
  { key: 'emergency', file: emergencyJson as PairsFile },
]

export const PHRASES_COUNT = PHRASE_GROUPS.reduce(
  (n, g) => n + Object.keys(g.file.pairs).length,
  0,
)
