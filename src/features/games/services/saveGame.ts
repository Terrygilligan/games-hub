import { useEffect, useRef } from 'react'

const SAVE_PREFIX = 'games-hub.save.'
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

export interface SavedGame<T> {
  day?: string // 'YYYY-MM-DD' for daily variants — a different day means stale
  savedAt: number
  state: T
}

export function saveGame<T>(id: string, state: T, day?: string) {
  try {
    const payload: SavedGame<T> = { day, savedAt: Date.now(), state }
    localStorage.setItem(SAVE_PREFIX + id, JSON.stringify(payload))
  } catch {
    // storage unavailable — resume silently won't work
  }
}

export function loadGame<T>(id: string, day?: string): T | null {
  try {
    const raw = localStorage.getItem(SAVE_PREFIX + id)
    if (!raw) return null
    const payload = JSON.parse(raw) as SavedGame<T>
    if (!payload || typeof payload.savedAt !== 'number') return null
    if (Date.now() - payload.savedAt > MAX_AGE_MS) {
      clearGame(id)
      return null
    }
    if (day !== undefined && payload.day !== day) {
      clearGame(id)
      return null
    }
    return payload.state
  } catch {
    return null
  }
}

export function clearGame(id: string) {
  try {
    localStorage.removeItem(SAVE_PREFIX + id)
  } catch {
    // ignore
  }
}

// Saves on: route unmount, page refresh/close (beforeunload), and tab hidden
// (visibilitychange — mobile app-switch). `save` decides whether there's a
// run worth persisting (e.g. phase 'playing'/'paused'); it must be cheap.
export function useAutoSave(save: () => void) {
  const ref = useRef(save)
  ref.current = save
  useEffect(() => {
    const fn = () => ref.current()
    const onHide = () => {
      if (document.visibilityState === 'hidden') fn()
    }
    window.addEventListener('beforeunload', fn)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.removeEventListener('beforeunload', fn)
      document.removeEventListener('visibilitychange', onHide)
      fn()
    }
  }, [])
}
