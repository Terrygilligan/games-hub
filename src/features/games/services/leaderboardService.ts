import type { LeaderboardEntry, ScorePayload } from '../types'
import { getDb } from '../../../lib/firebase'

const COLLECTION = 'games_leaderboards'
const CLAIMS_COLLECTION = 'games_nicknames'
const TOP_SCORES_LIMIT = 10

// One doc per player per board (`${gameId}_${playerId}`). Writes only when the
// new score beats the player's existing entry — rules also enforce this
// server-side, so a stale/lower score can never overwrite a better one.
export async function submitScore(payload: ScorePayload): Promise<boolean> {
  const db = await getDb()
  if (!db) return false
  try {
    const { doc, getDoc, setDoc, serverTimestamp } = await import('@firebase/firestore')
    const ref = doc(db, COLLECTION, `${payload.gameId}_${payload.playerId}`)
    const existing = await getDoc(ref)
    if (existing.exists() && Number(existing.data().score ?? 0) >= payload.score) {
      return true // already on the board with an equal or better score
    }
    await setDoc(ref, {
      gameId: payload.gameId,
      playerId: payload.playerId,
      nickname: payload.nickname,
      score: payload.score,
      createdAt: serverTimestamp(),
    })
    return true
  } catch {
    return false
  }
}

export type ClaimResult = 'claimed' | 'taken' | 'error'

// Atomic per-board nickname claim via a transaction on
// `games_nicknames/${gameId}_${lowercase name}` — the claim doc exists exactly
// once, so two players can't hold the same name. 'taken' = owned by another
// playerId; 'error' = backend unreachable (caller treats as "allow").
export async function claimNickname(
  gameId: string,
  nickname: string,
  playerId: string,
): Promise<ClaimResult> {
  const db = await getDb()
  if (!db) return 'claimed'
  const name = nickname.trim()
  const claimId = `${gameId}_${name.toLowerCase()}`
  if (!name) return 'taken'
  try {
    const { doc, runTransaction, serverTimestamp } = await import('@firebase/firestore')
    const ref = doc(db, CLAIMS_COLLECTION, claimId)
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref)
      if (snap.exists()) {
        return snap.data().playerId === playerId ? 'claimed' : 'taken'
      }
      tx.set(ref, {
        gameId,
        playerId,
        nickname: name,
        createdAt: serverTimestamp(),
      })
      return 'claimed'
    })
  } catch {
    return 'error'
  }
}

export async function fetchTopScores(gameId: string): Promise<LeaderboardEntry[]> {
  const db = await getDb()
  if (!db) return []
  try {
    const { collection, getDocs, limit, orderBy, query, where } = await import(
      '@firebase/firestore'
    )
    const q = query(
      collection(db, COLLECTION),
      where('gameId', '==', gameId),
      orderBy('score', 'desc'),
      orderBy('createdAt', 'asc'),
      limit(TOP_SCORES_LIMIT),
    )
    const snap = await getDocs(q)
    return snap.docs.map((doc) => {
      const data = doc.data()
      return {
        id: doc.id,
        gameId: data.gameId,
        playerId: data.playerId,
        nickname: data.nickname,
        score: data.score,
        createdAt: data.createdAt?.toMillis?.() ?? 0,
      }
    })
  } catch {
    return []
  }
}
