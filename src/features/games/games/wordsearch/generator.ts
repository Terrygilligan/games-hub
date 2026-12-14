// Word-search board generator — pure functions, deterministic per seed.
// Grid letters use each word's "grid form": NFD, diacritics stripped,
// uppercased (ß→SS stays length-consistent; Cyrillic unaffected). Words are
// placed in all 8 directions with bounded retries; the caller supplies an
// oversampled, seed-ordered pool and placement takes what fits.
import { mulberry32 } from '../../services/daily'

export interface Placement {
  row: number
  col: number
  dr: number
  dc: number
  length: number
}

export interface Board {
  size: number
  grid: string[][]
  placements: Placement[] // index-parallel to `words`
  words: string[] // grid forms actually placed, pool order
}

export interface Cell {
  r: number
  c: number
}

export const gridForm = (word: string): string =>
  word.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase()

// Playable candidate: a single token of letters, 3..size grid chars.
export const isCandidate = (word: string, size: number): boolean => {
  const g = gridForm(word)
  return g.length >= 3 && g.length <= size && /^\p{L}+$/u.test(g)
}

const LATIN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const ALPHABETS: Record<string, string> = {
  bg: 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЬЮЯ',
}
const alphabetFor = (lang: string): string => ALPHABETS[lang] ?? LATIN

const DIRS: ReadonlyArray<readonly [number, number]> = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
]

const tryPlace = (
  grid: string[][],
  word: string,
  size: number,
  rnd: () => number,
): Placement | null => {
  for (let attempt = 0; attempt < 100; attempt++) {
    const [dr, dc] = DIRS[Math.floor(rnd() * DIRS.length)]!
    const row = Math.floor(rnd() * size)
    const col = Math.floor(rnd() * size)
    const rEnd = row + dr * (word.length - 1)
    const cEnd = col + dc * (word.length - 1)
    if (rEnd < 0 || rEnd >= size || cEnd < 0 || cEnd >= size) continue
    let fits = true
    for (let i = 0; i < word.length; i++) {
      const cell = grid[row + dr * i]![col + dc * i]!
      if (cell !== '' && cell !== word[i]) {
        fits = false
        break
      }
    }
    if (!fits) continue
    for (let i = 0; i < word.length; i++) grid[row + dr * i]![col + dc * i] = word[i]!
    return { row, col, dr, dc, length: word.length }
  }
  return null
}

// Greedily place the first `count` placeable pool entries (pool ordering is
// the caller's seeded shuffle); unplaceable entries are skipped.
export function generate(
  size: number,
  pool: string[],
  count: number,
  seed: number,
  gridLang: string,
): Board {
  const rnd = mulberry32(seed)
  const grid: string[][] = Array.from({ length: size }, () => Array<string>(size).fill(''))
  const placements: Placement[] = []
  const words: string[] = []
  for (const w of pool) {
    if (words.length >= count) break
    const p = tryPlace(grid, w, size, rnd)
    if (p) {
      placements.push(p)
      words.push(w)
    }
  }
  const alpha = alphabetFor(gridLang)
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r]![c] === '') grid[r]![c] = alpha[Math.floor(rnd() * alpha.length)]!
    }
  }
  return { size, grid, placements, words }
}

export const placementCells = (p: Placement): Cell[] =>
  Array.from({ length: p.length }, (_, i) => ({ r: p.row + p.dr * i, c: p.col + p.dc * i }))

// Deterministic Fisher–Yates for pool ordering.
export const seededShuffle = <T,>(arr: T[], seed: number): T[] => {
  const rnd = mulberry32(seed)
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    const t = a[i]!
    a[i] = a[j]!
    a[j] = t
  }
  return a
}

// Snap anchor→pointer to the nearest of 8 directions, clamped on-board.
export const lineCells = (a: Cell, b: Cell, size: number): Cell[] => {
  const dr = b.r - a.r
  const dc = b.c - a.c
  const adr = Math.abs(dr)
  const adc = Math.abs(dc)
  if (adr === 0 && adc === 0) return [a]
  let sr = 0
  let sc = 0
  let steps = 0
  if (adr === 0) {
    sc = Math.sign(dc)
    steps = adc
  } else if (adc === 0) {
    sr = Math.sign(dr)
    steps = adr
  } else if (adr >= 2 * adc) {
    sr = Math.sign(dr)
    steps = adr
  } else if (adc >= 2 * adr) {
    sc = Math.sign(dc)
    steps = adc
  } else {
    sr = Math.sign(dr)
    sc = Math.sign(dc)
    steps = Math.max(1, Math.round((adr + adc) / 2))
  }
  while (steps > 0) {
    const r = a.r + sr * steps
    const c = a.c + sc * steps
    if (r >= 0 && r < size && c >= 0 && c < size) break
    steps--
  }
  const cells: Cell[] = []
  for (let i = 0; i <= steps; i++) cells.push({ r: a.r + sr * i, c: a.c + sc * i })
  return cells
}
