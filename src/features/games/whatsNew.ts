// Single source of truth for the current "What's new" release.
// Bump `id` + `bodyKey` (+ gameIds/until) per release — the banner shows once
// per id (localStorage) and everything auto-hides after `until`.

export const WHATS_NEW = {
  id: '2026-11-27-pause',
  bodyKey: 'games.whatsNew.pause',
  // Cards that get the NEW badge
  gameIds: [
    'snake',
    'memory',
    'minesweeper',
    'word-ladder',
    'sudoku',
    'crossword',
    'reaction',
    'math-drill',
    'simon',
    'breakout',
    'typing',
    'fifteen',
    'aim',
    'alien-shooter',
  ] as readonly string[],
  until: '2026-12-12',
} as const

const SEEN_KEY = 'games-hub.whatsNew.seen'

export const whatsNewActive = (): boolean => Date.now() < Date.parse(WHATS_NEW.until)

export const whatsNewSeen = (): boolean => {
  try {
    return localStorage.getItem(SEEN_KEY) === WHATS_NEW.id
  } catch {
    return true
  }
}

export const markWhatsNewSeen = () => {
  try {
    localStorage.setItem(SEEN_KEY, WHATS_NEW.id)
  } catch {
    // storage unavailable
  }
}
