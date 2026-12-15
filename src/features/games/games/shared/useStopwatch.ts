// Shared pause-aware stopwatch (whole seconds) — replaces the per-game
// elapsed + startRef + interval copies. `running` is the tick gate
// (typically `phase === 'playing' && !paused`): each time it goes true the
// anchor is re-based at now − elapsed, so resume picks up where it stopped
// and a fresh game (elapsed = 0) starts clean. `now()` reads the precise
// value between ticks (game-end/save), `seek` restores a saved elapsed
// (save/resume), `reset` re-arms for a new run.
import { useCallback, useEffect, useRef, useState } from 'react'

export function useStopwatch(running: boolean) {
  const [elapsed, setElapsed] = useState(0)
  const elapsedRef = useRef(0)
  const startRef = useRef(0)

  useEffect(() => {
    if (!running) return
    startRef.current = Date.now() - elapsedRef.current * 1000
    const id = window.setInterval(() => {
      const s = Math.floor((Date.now() - startRef.current) / 1000)
      elapsedRef.current = s
      setElapsed(s)
    }, 250)
    return () => window.clearInterval(id)
  }, [running])

  const now = useCallback(
    () =>
      running && startRef.current
        ? Math.floor((Date.now() - startRef.current) / 1000)
        : elapsedRef.current,
    [running],
  )

  const reset = useCallback(() => {
    elapsedRef.current = 0
    startRef.current = 0
    setElapsed(0)
  }, [])

  const seek = useCallback((seconds: number) => {
    elapsedRef.current = seconds
    startRef.current = Date.now() - seconds * 1000
    setElapsed(seconds)
  }, [])

  return { elapsed, now, reset, seek }
}

export const formatTime = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
