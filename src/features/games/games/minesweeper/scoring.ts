export const DIFFICULTY = {
  easy: { rows: 8, cols: 8, mines: 10, base: 600, par: 45 },
  medium: { rows: 12, cols: 12, mines: 20, base: 1400, par: 120 },
  hard: { rows: 16, cols: 16, mines: 40, base: 3000, par: 300 },
} as const
export type Mode = keyof typeof DIFFICULTY

export const calcScore = (base: number, par: number, seconds: number): number =>
  Math.round(base * Math.min(4, par / Math.max(1, seconds)))
