// Hand-authored Bulgarian present-tense tables — the top-10 survival verbs.
// Bulgarian cites verbs by the 1st-person singular present form (съм, имам…);
// that citation form is the card title. Six person rows per table.
// MT is NOT used for paradigms — these are authored, not generated.

export interface VerbForm {
  person: string // аз / ти / той·тя·то / ние / вие / те
  form: string
}

export interface VerbCard {
  inf: string
  gloss: Record<string, string> // UI-lang → meaning; missing langs fall back to en
  forms: VerbForm[]
}

const P3 = 'той · тя · то'

const table = (a: string, b: string, c: string, d: string, e: string, f: string): VerbForm[] => [
  { person: 'аз', form: a },
  { person: 'ти', form: b },
  { person: P3, form: c },
  { person: 'ние', form: d },
  { person: 'вие', form: e },
  { person: 'те', form: f },
]

export const VERBS: VerbCard[] = [
  {
    inf: 'съм',
    gloss: { en: 'to be', 'en-us': 'to be', de: 'sein', es: 'ser / estar', fr: 'être', nl: 'zijn' },
    forms: table('съм', 'си', 'е', 'сме', 'сте', 'са'),
  },
  {
    inf: 'имам',
    gloss: { en: 'to have', 'en-us': 'to have', de: 'haben', es: 'tener', fr: 'avoir', nl: 'hebben' },
    forms: table('имам', 'имаш', 'има', 'имаме', 'имате', 'имат'),
  },
  {
    inf: 'искам',
    gloss: { en: 'to want', 'en-us': 'to want', de: 'wollen', es: 'querer', fr: 'vouloir', nl: 'willen' },
    forms: table('искам', 'искаш', 'иска', 'искаме', 'искате', 'искат'),
  },
  {
    inf: 'мога',
    gloss: { en: 'can / to be able', 'en-us': 'can / to be able', de: 'können', es: 'poder', fr: 'pouvoir', nl: 'kunnen' },
    forms: table('мога', 'можеш', 'може', 'можем', 'можете', 'могат'),
  },
  {
    inf: 'ходя',
    gloss: { en: 'to go', 'en-us': 'to go', de: 'gehen', es: 'ir', fr: 'aller', nl: 'gaan' },
    forms: table('ходя', 'ходиш', 'ходи', 'ходим', 'ходите', 'ходят'),
  },
  {
    inf: 'говоря',
    gloss: { en: 'to speak', 'en-us': 'to speak', de: 'sprechen', es: 'hablar', fr: 'parler', nl: 'spreken' },
    forms: table('говоря', 'говориш', 'говори', 'говорим', 'говорите', 'говорят'),
  },
  {
    inf: 'знам',
    gloss: { en: 'to know', 'en-us': 'to know', de: 'wissen', es: 'saber', fr: 'savoir', nl: 'weten' },
    forms: table('знам', 'знаеш', 'знае', 'знаем', 'знаете', 'знаят'),
  },
  {
    inf: 'ям',
    gloss: { en: 'to eat', 'en-us': 'to eat', de: 'essen', es: 'comer', fr: 'manger', nl: 'eten' },
    forms: table('ям', 'ядеш', 'яде', 'ядем', 'ядете', 'ядат'),
  },
  {
    inf: 'пия',
    gloss: { en: 'to drink', 'en-us': 'to drink', de: 'trinken', es: 'beber', fr: 'boire', nl: 'drinken' },
    forms: table('пия', 'пиеш', 'пие', 'пием', 'пиете', 'пият'),
  },
  {
    inf: 'виждам',
    gloss: { en: 'to see', 'en-us': 'to see', de: 'sehen', es: 'ver', fr: 'voir', nl: 'zien' },
    forms: table('виждам', 'виждаш', 'вижда', 'виждаме', 'виждате', 'виждат'),
  },
]

export const VERBS_COUNT = VERBS.length
