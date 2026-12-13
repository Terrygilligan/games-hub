// Bulgarian Cyrillic alphabet (азбука) — the standard kids'-primer word for
// each letter, paired with an emoji stand-in until real illustrations land.
// Ь never starts a Bulgarian word (soft sign is medial-only) — primers teach
// it inside "бульон", which is why its word starts with б.
export interface AlphabetLetter {
  upper: string
  lower: string
  word: string
  emoji: string
}

export const BG_ALPHABET: AlphabetLetter[] = [
  { upper: 'А', lower: 'а', word: 'автобус', emoji: '🚌' },
  { upper: 'Б', lower: 'б', word: 'банан', emoji: '🍌' },
  { upper: 'В', lower: 'в', word: 'влак', emoji: '🚂' },
  { upper: 'Г', lower: 'г', word: 'гъба', emoji: '🍄' },
  { upper: 'Д', lower: 'д', word: 'дърво', emoji: '🌳' },
  { upper: 'Е', lower: 'е', word: 'елен', emoji: '🦌' },
  { upper: 'Ж', lower: 'ж', word: 'жаба', emoji: '🐸' },
  { upper: 'З', lower: 'з', word: 'заек', emoji: '🐰' },
  { upper: 'И', lower: 'и', word: 'игла', emoji: '🪡' },
  { upper: 'Й', lower: 'й', word: 'йогурт', emoji: '🥛' },
  { upper: 'К', lower: 'к', word: 'къща', emoji: '🏠' },
  { upper: 'Л', lower: 'л', word: 'лъв', emoji: '🦁' },
  { upper: 'М', lower: 'м', word: 'мечка', emoji: '🐻' },
  { upper: 'Н', lower: 'н', word: 'нос', emoji: '👃' },
  { upper: 'О', lower: 'о', word: 'очи', emoji: '👀' },
  { upper: 'П', lower: 'п', word: 'пеперуда', emoji: '🦋' },
  { upper: 'Р', lower: 'р', word: 'риба', emoji: '🐟' },
  { upper: 'С', lower: 'с', word: 'слънце', emoji: '☀️' },
  { upper: 'Т', lower: 'т', word: 'тигър', emoji: '🐯' },
  { upper: 'У', lower: 'у', word: 'ухо', emoji: '👂' },
  { upper: 'Ф', lower: 'ф', word: 'фламинго', emoji: '🦩' },
  { upper: 'Х', lower: 'х', word: 'хляб', emoji: '🍞' },
  { upper: 'Ц', lower: 'ц', word: 'цвете', emoji: '🌸' },
  { upper: 'Ч', lower: 'ч', word: 'чайка', emoji: '🐦' },
  { upper: 'Ш', lower: 'ш', word: 'шапка', emoji: '👒' },
  { upper: 'Щ', lower: 'щ', word: 'щур', emoji: '🪲' },
  { upper: 'Ъ', lower: 'ъ', word: 'ъгъл', emoji: '📐' },
  { upper: 'Ь', lower: 'ь', word: 'бульон', emoji: '🍲' },
  { upper: 'Ю', lower: 'ю', word: 'юмрук', emoji: '✊' },
  { upper: 'Я', lower: 'я', word: 'ябълка', emoji: '🍎' },
]
