const BEST_PREFIX = 'games-hub.best.'
const DAILY_SUFFIX = '.daily'

// Games whose stored "best" is better when lower (minesweeper stores seconds).
const LOWER_IS_BETTER = new Set(['minesweeper'])

const read = (key: string): number | null => {
  const v = Number(localStorage.getItem(key))
  return v && !Number.isNaN(v) ? v : null // 0/unset counts as no best
}

const scanPrefix = (prefix: string, low: boolean, daily?: boolean): number | null => {
  let best: number | null = null
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (!key || (key !== prefix && !key.startsWith(prefix + '.'))) continue
    if (daily !== undefined && key.endsWith(DAILY_SUFFIX) !== daily) continue
    const v = read(key)
    if (v === null) continue
    if (best === null || (low ? v < best : v > best)) best = v
  }
  return best
}

// Aggregate best across all of a game's stored keys — used by hub cards where
// the caller knows the registry id ('math-drill'), not the storage variants.
export function getPersonalBest(gameId: string): number | null {
  try {
    return scanPrefix(BEST_PREFIX + gameId, LOWER_IS_BETTER.has(gameId))
  } catch {
    return null
  }
}

// Best for a specific leaderboard board id — used by LeaderboardModal, which
// receives board ids like '2048-daily' or 'math-drill.easy'. Board ids map to
// storage keys as `best.<id>[.<variant>][.daily]` (daily is a '-daily' suffix
// on the board id). Falls back to the flat game key (connect-four stores no
// variant), then to the aggregate across variant keys with the same daily
// flag (memory/minesweeper store only per-mode keys under a base board id).
export function getBoardBest(boardId: string): number | null {
  try {
    const daily = boardId.endsWith('-daily')
    const stripped = daily ? boardId.slice(0, -'-daily'.length) : boardId
    const dot = stripped.indexOf('.')
    const id = dot === -1 ? stripped : stripped.slice(0, dot)
    const variant = dot === -1 ? '' : stripped.slice(dot + 1)

    const candidates = [
      BEST_PREFIX + id + (variant ? '.' + variant : '') + (daily ? DAILY_SUFFIX : ''),
      BEST_PREFIX + id + (daily ? DAILY_SUFFIX : ''),
    ]
    for (const key of candidates) {
      const v = read(key)
      if (v !== null) return v
    }
    return scanPrefix(BEST_PREFIX + id, LOWER_IS_BETTER.has(id), daily)
  } catch {
    return null
  }
}
