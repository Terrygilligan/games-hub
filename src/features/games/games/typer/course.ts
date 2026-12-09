// Touch-typing course engine — teaches finger→key-position mapping, so one
// curriculum skeleton drives multiple layouts (English QWERTY + Bulgarian
// phonetic). Positions are the physical ANSI keys; layouts map them to
// displayed letters.
import { enFour, enFive, enSix } from '../../../../i18n/dictionaries/enWords'
import { four as bgFour, five as bgFive, six as bgSix } from '../../../../i18n/dictionaries/bgWords'

export type LayoutId = 'en' | 'bg'
export type Finger = 'lp' | 'lr' | 'lm' | 'li' | 'ri' | 'rm' | 'rr' | 'rp' | 'th'

// Physical ANSI QWERTY rows (top→bottom). Finger zone per position follows
// standard ten-finger assignments: left index covers f/g + r/t + v/b + 4/5.
export const KEY_ROWS = ['`1234567890-=', 'qwertyuiop[]\\', "asdfghjkl;'", 'zxcvbnm,./']

const FINGER_MAP: Record<string, Finger> = {}
const assign = (keys: string, f: Finger) => {
  for (const k of keys) FINGER_MAP[k] = f
}
assign('`1', 'lp')
assign('2qaz', 'lr')
assign('3ewsx', 'lm')
assign('45rtfgvb', 'li')
assign('67yhnujm', 'ri')
assign('8ik,', 'rm')
assign('9ol.', 'rr')
assign('0p;/-=[]\\\'', 'rp')

export const fingerOf = (pos: string): Finger => FINGER_MAP[pos] ?? 'th'
export const handOf = (f: Finger): 'left' | 'right' =>
  f === 'lp' || f === 'lr' || f === 'lm' || f === 'li' ? 'left' : 'right'

// Bulgarian (Phonetic Traditional, KBDBGPH1) — Cyrillic on the same positions.
const BG_MAP: Record<string, string> = {
  '`': 'ч',
  q: 'я', w: 'в', e: 'е', r: 'р', t: 'т', y: 'ъ', u: 'у', i: 'и', o: 'о', p: 'п',
  '[': 'ш', ']': 'щ', '\\': 'ю',
  a: 'а', s: 'с', d: 'д', f: 'ф', g: 'г', h: 'х', j: 'й', k: 'к', l: 'л',
  z: 'з', x: 'ь', c: 'ц', v: 'ж', b: 'б', n: 'н', m: 'м',
}

export interface CourseLayout {
  id: LayoutId
  // physical position → displayed (lowercase) char
  keyChar: (pos: string) => string
  // displayed char → {pos, shift} — resolves capitals + shifted symbols to
  // their base position; null = not on this layout
  resolve: (ch: string) => { pos: string; shift: boolean } | null
  words: string[]
  sentences: string[]
}

// shifted symbol → base position, per layout
const SHIFT_EN: Record<string, string> = {
  '~': '`', '!': '1', '@': '2', '#': '3', '$': '4', '%': '5', '^': '6', '&': '7',
  '*': '8', '(': '9', ')': '0', '_': '-', '+': '=', '{': '[', '}': ']', '|': '\\',
  ':': ';', '"': "'", '<': ',', '>': '.', '?': '/',
}
// Bulgarian Phonetic Traditional shifts (CLDR bg-t-k0-chromeos-qwerty)
const SHIFT_BG: Record<string, string> = {
  '!': '1', '@': '2', '№': '3', '$': '4', '%': '5', '€': '6', '§': '7', '*': '8',
  '(': '9', ')': '0', '–': '-', '+': '=', ':': ';', '"': "'", '„': ',', '“': '.', '?': '/',
}

const isUpper = (ch: string): boolean => ch !== ch.toLowerCase() && ch === ch.toUpperCase()

const EN_WORDS = [...enFour, ...enFive, ...enSix]
const BG_WORDS = [...bgFour, ...bgFive, ...bgSix]

const EN_SENTENCES = [
  'The quick brown fox jumps over the lazy dog.',
  'Practice makes perfect when you type every day.',
  'A calm mind types faster than a hurried one.',
  'Fresh coffee and a quiet room help you focus.',
  'Small steps every day lead to big results.',
  'Good habits are built one keystroke at a time.',
  'Every expert was once a beginner who kept going.',
  'Patience and rhythm beat speed every single time.',
]

const BG_SENTENCES = [
  'Тихата вода е най-дълбока.',
  'Умението идва с всеки ден практика.',
  'Светът е голям и красив.',
  'Доброто начало е половината работа.',
  'Всяка сряда носи нови уроци.',
  'Слънцето грее над планината.',
]

const inv = (map: Record<string, string>): Record<string, string> => {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(map)) out[v] = k
  return out
}
const BG_INV = inv(BG_MAP)

const makeResolve =
  (invMap: Record<string, string>, shiftMap: Record<string, string>) =>
  (ch: string): { pos: string; shift: boolean } | null => {
    if (shiftMap[ch]) return { pos: shiftMap[ch], shift: true }
    const lower = ch.toLowerCase()
    const pos = invMap[lower] ?? (KEY_ROWS.some((r) => r.includes(lower)) ? lower : null)
    if (!pos) return null
    return { pos, shift: isUpper(ch) }
  }

export const LAYOUTS: Record<LayoutId, CourseLayout> = {
  en: {
    id: 'en',
    keyChar: (pos) => pos,
    resolve: makeResolve({}, SHIFT_EN),
    words: EN_WORDS,
    sentences: EN_SENTENCES,
  },
  bg: {
    id: 'bg',
    keyChar: (pos) => BG_MAP[pos] ?? pos,
    resolve: makeResolve(BG_INV, SHIFT_BG),
    words: BG_WORDS,
    sentences: BG_SENTENCES,
  },
}

// --- Curriculum ---------------------------------------------------------

export type LessonKind = 'keys' | 'words' | 'sentences' | 'caps' | 'numbers' | 'symbols' | 'final'

export interface LessonDef {
  kind: LessonKind
  keys?: string // new physical positions introduced (keys/numbers kinds)
}

export interface StageDef {
  id: string // i18n key suffix under games.course.stages
  minWpm: number // 2-star WPM target
  lessons: LessonDef[]
}

const keys = (k: string): LessonDef => ({ kind: 'keys', keys: k })
const words: LessonDef = { kind: 'words' }
const sentences: LessonDef = { kind: 'sentences' }
const caps: LessonDef = { kind: 'caps' }
const symbols: LessonDef = { kind: 'symbols' }
const final: LessonDef = { kind: 'final' }

const SHARED_HEAD = (topExtra: LessonDef[]): StageDef[] => [
  {
    id: 'home',
    minWpm: 10,
    lessons: [keys('fj'), keys('dk'), keys('sl'), keys('a;'), keys('gh'), words],
  },
  {
    id: 'top',
    minWpm: 12,
    lessons: [keys('ru'), keys('ei'), keys('wo'), keys('qp'), keys('ty'), ...topExtra, words],
  },
  {
    id: 'bottom',
    minWpm: 14,
    lessons: [keys('vm'), keys('c,'), keys('x.'), keys('z/'), keys('bn'), words],
  },
]

const SHARED_TAIL = (fluencyWpm: number, capsWpm: number, numWpm: number, gradWpm: number): StageDef[] => [
  {
    id: 'fluency',
    minWpm: fluencyWpm,
    lessons: [words, sentences, sentences],
  },
  {
    id: 'caps',
    minWpm: capsWpm,
    lessons: [caps, { kind: 'sentences' }, { kind: 'sentences' }],
  },
  {
    id: 'numbers',
    minWpm: numWpm,
    lessons: [keys('12345'), keys('67890'), { kind: 'numbers' }],
  },
  {
    id: 'grad',
    minWpm: gradWpm,
    lessons: [symbols, final],
  },
]

export const COURSES: Record<LayoutId, StageDef[]> = {
  en: [...SHARED_HEAD([]), ...SHARED_TAIL(18, 18, 15, 25)],
  // BG phonetic adds the extra Cyrillic-only positions ш щ ю ч as two lessons.
  bg: [...SHARED_HEAD([keys('[]'), keys('\\`')]), ...SHARED_TAIL(15, 15, 12, 22)],
}

export interface FlatLesson {
  stageIdx: number
  lessonIdx: number
  stage: StageDef
  lesson: LessonDef
  globalIdx: number
}

export const flatLessons = (stages: StageDef[]): FlatLesson[] => {
  const out: FlatLesson[] = []
  stages.forEach((stage, stageIdx) =>
    stage.lessons.forEach((lesson, lessonIdx) =>
      out.push({ stageIdx, lessonIdx, stage, lesson, globalIdx: out.length }),
    ),
  )
  return out
}

// Physical positions the learner knows at lesson `globalIdx` (inclusive).
export const learnedPositions = (stages: StageDef[], globalIdx: number): Set<string> => {
  const set = new Set<string>()
  for (const fl of flatLessons(stages)) {
    if (fl.globalIdx > globalIdx) break
    if (fl.lesson.keys) for (const k of fl.lesson.keys) set.add(k)
  }
  return set
}

// --- Progress --------------------------------------------------------------

export interface LessonProgress {
  stars: number // 0-3
  wpm: number
  acc: number
}

const progressKey = (layoutId: LayoutId) => `games-hub.course.${layoutId}`
const bestKey = (layoutId: LayoutId) => `games-hub.best.typing-course${layoutId === 'bg' ? '-bg' : ''}`

export const loadProgress = (layoutId: LayoutId): Record<number, LessonProgress> => {
  try {
    return JSON.parse(localStorage.getItem(progressKey(layoutId)) ?? '{}') as Record<
      number,
      LessonProgress
    >
  } catch {
    return {}
  }
}

export const saveLesson = (
  layoutId: LayoutId,
  globalIdx: number,
  rec: LessonProgress,
): Record<number, LessonProgress> => {
  const all = loadProgress(layoutId)
  const prev = all[globalIdx]
  all[globalIdx] = {
    stars: Math.max(prev?.stars ?? 0, rec.stars),
    wpm: Math.max(prev?.wpm ?? 0, rec.wpm),
    acc: Math.max(prev?.acc ?? 0, rec.acc),
  }
  try {
    localStorage.setItem(progressKey(layoutId), JSON.stringify(all))
    const total = Object.values(all).reduce((s, r) => s + r.stars, 0)
    const prevBest = Number(localStorage.getItem(bestKey(layoutId))) || 0
    if (total > prevBest) localStorage.setItem(bestKey(layoutId), String(total))
  } catch {
    // storage unavailable — progress won't persist
  }
  return all
}

export const totalStars = (progress: Record<number, LessonProgress>): number =>
  Object.values(progress).reduce((s, r) => s + r.stars, 0)

// Linear unlock: lesson 0 open; others need ≥1 star on the previous lesson.
export const isUnlocked = (
  progress: Record<number, LessonProgress>,
  globalIdx: number,
): boolean => globalIdx === 0 || (progress[globalIdx - 1]?.stars ?? 0) >= 1

export const starCount = (acc: number, wpm: number, stage: StageDef): number => {
  if (acc < 0.9) return 0
  if (acc < 0.95 || wpm < stage.minWpm) return 1
  if (acc < 0.98 || wpm < stage.minWpm * 1.4) return 2
  return 3
}

// --- Drill generation --------------------------------------------------------

const pick = <T,>(arr: T[], rng: () => number): T => arr[Math.floor(rng() * arr.length)]

// chars the layout shows for a set of positions
const charsFor = (layout: CourseLayout, positions: Set<string>): string[] =>
  [...positions].map((p) => layout.keyChar(p))

const shuffleArr = <T,>(arr: T[], rng: () => number): T[] => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// letter drills: space-separated groups of 2–4 chars, new keys emphasized
const letterDrill = (layout: CourseLayout, newKeys: string, learned: Set<string>, rng: () => number): string => {
  const fresh = [...newKeys].map((p) => layout.keyChar(p))
  const known = charsFor(layout, learned)
  const groups: string[] = []
  // classic anchor pattern first
  if (fresh.length >= 2) groups.push(`${fresh[0]}${fresh[1]}${fresh[0]}${fresh[1]}`)
  for (let g = groups.length; g < 14; g++) {
    const len = 2 + Math.floor(rng() * 3)
    let grp = ''
    for (let i = 0; i < len; i++) {
      // ~65% new keys, ~35% review
      const pool = rng() < 0.65 || known.length === 0 ? fresh : known
      grp += pick(pool, rng)
    }
    groups.push(grp)
  }
  return groups.join(' ')
}

const wordsFor = (layout: CourseLayout, allowed: string[], rng: () => number, count: number): string[] => {
  const ok = new Set(allowed)
  const pool = layout.words.filter((w) => [...w].every((c) => ok.has(c.toLowerCase())))
  return shuffleArr(pool, rng).slice(0, count)
}

// all letter positions on the layout (for word filtering after letters learned)
const letterPositions = (): Set<string> => {
  const set = new Set<string>()
  for (const row of KEY_ROWS.slice(1)) for (const p of row) set.add(p)
  return set
}

const wordDrill = (layout: CourseLayout, learned: Set<string>, rng: () => number): string => {
  const letters = [...learned].filter((p) => /[a-z]/.test(p)).map((p) => layout.keyChar(p))
  let pool = wordsFor(layout, letters, rng, 10)
  if (pool.length < 6) {
    // too few words for the learned set — pad with letter groups
    const extra = letterDrill(layout, [...learned].join(''), learned, rng)
    pool = [...pool, ...extra.split(' ')]
  }
  return pool.join(' ')
}

const sentenceDrill = (
  layout: CourseLayout,
  rng: () => number,
  withCaps: boolean,
  withPunct: boolean,
): string => {
  if (withCaps && withPunct) {
    // real sentences
    return [pick(layout.sentences, rng), pick(layout.sentences, rng)].join(' ')
  }
  const letters = [...letterPositions()].map((p) => layout.keyChar(p))
  const words = wordsFor(layout, letters, rng, 8)
  if (words.length < 4) return words.join(' ')
  const body = words.join(' ')
  if (!withCaps && !withPunct) return body
  const capped = body.charAt(0).toUpperCase() + body.slice(1)
  return withPunct ? `${capped}.` : capped
}

const capsDrill = (layout: CourseLayout, rng: () => number): string => {
  const letters = shuffleArr(
    [...letterPositions()].map((p) => layout.keyChar(p)).filter((c) => /[a-zа-я]/i.test(c)),
    rng,
  ).slice(0, 10)
  const pairs = letters.map((c) => `${c.toUpperCase()}${c}${c.toUpperCase()}${c}`)
  const words = wordsFor(layout, letters, rng, 4).map((w) => w.charAt(0).toUpperCase() + w.slice(1))
  return [...pairs.slice(0, 6), ...words].join(' ')
}

const numbersDrill = (rng: () => number): string => {
  const groups: string[] = []
  for (let i = 0; i < 10; i++) {
    const len = 3 + Math.floor(rng() * 3)
    let g = ''
    for (let j = 0; j < len; j++) g += String(Math.floor(rng() * 10))
    groups.push(g)
  }
  return groups.join(' ')
}

// shifted pairs teach finger + Shift together
const symbolsDrill = (): string => "1! 2@ 3# 4$ 5% 6^ 7& 8* 9( 0) -_ =+ ;: '\" ,< .> /?"

// Deterministic-ish drill per attempt (Math.random fine — practice, not scored)
export const buildDrill = (
  layoutId: LayoutId,
  fl: FlatLesson,
  rng: () => number = Math.random,
): string => {
  const layout = LAYOUTS[layoutId]
  const { lesson, stage } = fl
  const learned = learnedPositions(COURSES[layoutId], fl.globalIdx)

  switch (lesson.kind) {
    case 'keys':
      return letterDrill(layout, lesson.keys ?? '', learned, rng)
    case 'words':
      return wordDrill(layout, learned, rng)
    case 'sentences':
      return sentenceDrill(layout, rng, stage.id === 'caps' || stage.id === 'grad', stage.id !== 'fluency')
    case 'caps':
      return capsDrill(layout, rng)
    case 'numbers':
      return numbersDrill(rng)
    case 'symbols':
      return symbolsDrill()
    case 'final':
      return sentenceDrill(layout, rng, true, true)
  }
}

// Display label for a lesson chip (the new letters, or a kind icon)
export const lessonLabel = (layoutId: LayoutId, lesson: LessonDef): string => {
  const layout = LAYOUTS[layoutId]
  if (lesson.keys) return [...lesson.keys].map((p) => layout.keyChar(p)).join(' ')
  switch (lesson.kind) {
    case 'words':
      return 'abc'
    case 'sentences':
      return '…'
    case 'caps':
      return 'Aa'
    case 'numbers':
      return '123'
    case 'symbols':
      return '!@#'
    case 'final':
      return '★'
    default:
      return '·'
  }
}
