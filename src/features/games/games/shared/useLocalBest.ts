// Shared personal-best storage — replaces the per-game loadBest/saveBest/
// isNewBest copies. Key convention: games-hub.best.<id>[.<mode>][.daily]
// (must stay in sync with services/personalBest.ts, which scans the same
// namespace for hub cards and leaderboard bests).
import { useCallback, useEffect, useState } from 'react'

const BEST_PREFIX = 'games-hub.best.'

export function bestKey(id: string, opts?: { mode?: string; daily?: boolean }): string {
  return BEST_PREFIX + id + (opts?.mode ? '.' + opts.mode : '') + (opts?.daily ? '.daily' : '')
}

// 0 = no best recorded (all games store strictly positive values)
export function readBest(key: string): number {
  try {
    return Number(localStorage.getItem(key)) || 0
  } catch {
    return 0
  }
}

export function writeBest(key: string, v: number) {
  try {
    localStorage.setItem(key, String(v))
  } catch {
    // storage unavailable — best won't persist
  }
}

export function useLocalBest(key: string, opts?: { lowerIsBetter?: boolean }) {
  const lower = opts?.lowerIsBetter ?? false
  const [best, setBest] = useState(() => readBest(key))
  const [isNewBest, setIsNewBest] = useState(false)

  // Re-read when the key changes (mode/daily switch); a fresh key means any
  // pending new-best flag belongs to a different board.
  useEffect(() => {
    setBest(readBest(key))
    setIsNewBest(false)
  }, [key])

  // Returns true when the score beat the stored best (and persists it).
  const record = useCallback(
    (score: number): boolean => {
      const prev = readBest(key)
      const better = lower ? prev === 0 || score < prev : score > prev
      if (better) {
        writeBest(key, score)
        setBest(score)
        setIsNewBest(true)
      }
      return better
    },
    [key, lower],
  )

  const clearNewBest = useCallback(() => setIsNewBest(false), [])

  return { best, isNewBest, record, clearNewBest }
}
