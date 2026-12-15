// Shared score-submit flow — replaces the per-game handleSubmit copies:
// trim + persist nickname → submitScore → submitted flag. boardId/score are
// resolver functions read at submit time so daily/mode-ref variants need no
// dep juggling.
import { useCallback, useRef, useState } from 'react'
import { submitScore } from '../../services/leaderboardService'
import { getPlayerId, setNickname } from '../../services/playerIdentity'

export function useScoreSubmit(boardId: () => string, getScore: () => number) {
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const boardIdRef = useRef(boardId)
  boardIdRef.current = boardId
  const getScoreRef = useRef(getScore)
  getScoreRef.current = getScore

  const submit = useCallback(async (nickname: string) => {
    const name = nickname.trim()
    if (!name) return
    setSubmitting(true)
    setNickname(name)
    const ok = await submitScore({
      gameId: boardIdRef.current(),
      playerId: getPlayerId(),
      nickname: name,
      score: getScoreRef.current(),
    })
    setSubmitting(false)
    if (ok) setSubmitted(true)
  }, [])

  const reset = useCallback(() => {
    setSubmitting(false)
    setSubmitted(false)
  }, [])

  return { submitting, submitted, submit, reset }
}
