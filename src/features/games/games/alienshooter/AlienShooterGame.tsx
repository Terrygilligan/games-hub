import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Pause, Play, RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react'
import { useTranslation } from '../../../../i18n'
import { getNickname, getPlayerId, setNickname } from '../../services/playerIdentity'
import { submitScore } from '../../services/leaderboardService'
import { isMuted, setMuted, sfx } from '../../audio'
import LeaderboardModal from '../../components/LeaderboardModal'
import PauseOverlay from '../../components/PauseOverlay'
import GameOverModal from './GameOverModal'

const W = 480
const H = 360
const SHIP_W = 26
const SHIP_H = 14
const SHIP_Y = H - 24
const SHIP_SPEED = 5
const ROWS = 4
const COLS = 9
const ALIEN_W = 24
const ALIEN_H = 16
const GAP_X = 14
const GAP_Y = 12
const GRID_TOP = 36
const EDGE = 20
const P_BULLET_V = 7
const FIRE_CD = 18 // frames between auto-fire shots
const INVULN = 70 // frames of post-hit invulnerability
const ROW_POINTS = [40, 30, 20, 10] // top row worth most
const ROW_COLORS = ['#f472b6', '#f59563', '#4ade80', '#38bdf8']
const BEST_KEY = 'games-hub.best.alien-shooter'

type Phase = 'ready' | 'playing' | 'paused' | 'over'

interface Bullet {
  x: number
  y: number
}

interface World {
  px: number // ship center x
  aliens: boolean[][] // alive grid
  gx: number // formation origin x
  gy: number // formation origin y
  dir: 1 | -1
  bullets: Bullet[]
  eBullets: Bullet[]
  left: boolean
  right: boolean
  firing: boolean
  cd: number
  inv: number
  march: number // frames until next march tick
  lives: number
  wave: number
  score: number
}

const aliveCount = (w: World) => w.aliens.flat().filter(Boolean).length

const freshWorld = (wave = 1): World => ({
  px: W / 2,
  aliens: Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => true)),
  gx: EDGE,
  gy: GRID_TOP,
  dir: 1,
  bullets: [],
  eBullets: [],
  left: false,
  right: false,
  firing: false,
  cd: 0,
  inv: 0,
  march: 0,
  lives: 3,
  wave,
  score: 0,
})

const loadBest = (): number => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0
  } catch {
    return 0
  }
}

const saveBest = (v: number) => {
  try {
    localStorage.setItem(BEST_KEY, String(v))
  } catch {
    // storage unavailable — best won't persist
  }
}

export default function AlienShooterGame() {
  const { t } = useTranslation()

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const worldRef = useRef<World>(freshWorld())
  const rafRef = useRef(0)
  const phaseRef = useRef<Phase>('ready')
  const scoreRef = useRef(0)

  const [phase, setPhase] = useState<Phase>('ready')
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [wave, setWave] = useState(1)
  const [best, setBest] = useState(loadBest)
  const [muted, setMutedState] = useState(isMuted)
  const [isNewBest, setIsNewBest] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [showLeaderboard, setShowLeaderboard] = useState(false)

  const setPhaseSync = useCallback((p: Phase) => {
    phaseRef.current = p
    setPhase(p)
  }, [])

  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const w = worldRef.current
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(0, 0, W, H)

    // stars backdrop
    ctx.fillStyle = '#334155'
    for (let i = 0; i < 40; i++) {
      const sx = (i * 97) % W
      const sy = (i * 53) % H
      ctx.fillRect(sx, sy, 1.5, 1.5)
    }

    // aliens
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (!w.aliens[r][c]) continue
        const ax = w.gx + c * (ALIEN_W + GAP_X)
        const ay = w.gy + r * (ALIEN_H + GAP_Y)
        ctx.fillStyle = ROW_COLORS[r % ROW_COLORS.length]
        ctx.fillRect(ax + 3, ay, ALIEN_W - 6, 6)
        ctx.fillRect(ax, ay + 6, ALIEN_W, ALIEN_H - 8)
        ctx.fillRect(ax + 4, ay + ALIEN_H - 2, 5, 4)
        ctx.fillRect(ax + ALIEN_W - 9, ay + ALIEN_H - 2, 5, 4)
        ctx.fillStyle = '#0f172a'
        ctx.fillRect(ax + 6, ay + 7, 4, 3)
        ctx.fillRect(ax + ALIEN_W - 10, ay + 7, 4, 3)
      }
    }

    // player bullets
    ctx.fillStyle = '#e2e8f0'
    for (const b of w.bullets) ctx.fillRect(b.x - 1.5, b.y - 6, 3, 8)
    // enemy bullets
    ctx.fillStyle = '#f87171'
    for (const b of w.eBullets) ctx.fillRect(b.x - 1.5, b.y - 6, 3, 8)

    // ship (blinks while invulnerable)
    if (w.inv <= 0 || w.inv % 8 < 5) {
      ctx.fillStyle = '#38bdf8'
      ctx.beginPath()
      ctx.moveTo(w.px, SHIP_Y - SHIP_H)
      ctx.lineTo(w.px - SHIP_W / 2, SHIP_Y + 4)
      ctx.lineTo(w.px + SHIP_W / 2, SHIP_Y + 4)
      ctx.closePath()
      ctx.fill()
      ctx.fillRect(w.px - SHIP_W / 2, SHIP_Y + 4, SHIP_W, 4)
    }
  }, [])

  const finish = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    sfx.gameOver()
    const final = scoreRef.current
    if (final > loadBest()) {
      saveBest(final)
      setBest(final)
      setIsNewBest(true)
    }
    setPhaseSync('over')
  }, [setPhaseSync])

  const loseLife = useCallback(
    (w: World) => {
      w.lives -= 1
      setLives(w.lives)
      if (w.lives <= 0) {
        finish()
        return
      }
      w.inv = INVULN
      w.eBullets = []
      w.px = W / 2
      sfx.hit()
    },
    [finish],
  )

  const step = useCallback(() => {
    if (phaseRef.current !== 'playing') return
    const w = worldRef.current

    if (w.left) w.px = Math.max(SHIP_W / 2, w.px - SHIP_SPEED)
    if (w.right) w.px = Math.min(W - SHIP_W / 2, w.px + SHIP_SPEED)
    if (w.inv > 0) w.inv -= 1
    if (w.cd > 0) w.cd -= 1

    // fire
    if (w.firing && w.cd <= 0 && w.bullets.length < 3) {
      w.bullets.push({ x: w.px, y: SHIP_Y - SHIP_H })
      w.cd = FIRE_CD
      sfx.shoot()
    }

    // formation speed scales with wave + dead aliens
    const dead = ROWS * COLS - aliveCount(w)
    const speed = (0.25 + w.wave * 0.1) * (1 + (dead / (ROWS * COLS)) * 1.6)

    // march tick — tempo tracks formation speed
    w.march -= 1
    if (w.march <= 0) {
      sfx.march()
      w.march = Math.max(10, Math.round(28 / (speed * 4)))
    }

    // move formation
    const gw = COLS * (ALIEN_W + GAP_X) - GAP_X
    w.gx += w.dir * speed
    if (w.gx <= EDGE || w.gx + gw >= W - EDGE) {
      w.dir = w.dir === 1 ? -1 : 1
      w.gx = Math.max(EDGE, Math.min(W - EDGE - gw, w.gx))
      w.gy += 10
    }

    // player bullets
    for (const b of w.bullets) b.y -= P_BULLET_V
    w.bullets = w.bullets.filter((b) => b.y > -10)

    // enemy fire — random alive alien in the lowest live row of a column
    if (w.eBullets.length < Math.min(4, 1 + w.wave) && Math.random() < 0.006 + w.wave * 0.004) {
      const cols: number[] = []
      for (let c = 0; c < COLS; c++) if (w.aliens.some((row) => row[c])) cols.push(c)
      if (cols.length) {
        const c = cols[Math.floor(Math.random() * cols.length)]
        let r = ROWS - 1
        while (r >= 0 && !w.aliens[r][c]) r -= 1
        w.eBullets.push({
          x: w.gx + c * (ALIEN_W + GAP_X) + ALIEN_W / 2,
          y: w.gy + r * (ALIEN_H + GAP_Y) + ALIEN_H,
        })
      }
    }
    const eSpeed = 2.6 + w.wave * 0.4
    for (const b of w.eBullets) b.y += eSpeed
    w.eBullets = w.eBullets.filter((b) => b.y < H + 10)

    // bullets vs bullets (mutual cancel)
    for (let i = w.bullets.length - 1; i >= 0; i--) {
      const j = w.eBullets.findIndex(
        (e) => Math.abs(e.x - w.bullets[i].x) < 6 && Math.abs(e.y - w.bullets[i].y) < 10,
      )
      if (j >= 0) {
        w.bullets.splice(i, 1)
        w.eBullets.splice(j, 1)
        sfx.explode()
      }
    }

    // player bullets vs aliens
    for (let i = w.bullets.length - 1; i >= 0; i--) {
      const b = w.bullets[i]
      let hit = false
      outer: for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (!w.aliens[r][c]) continue
          const ax = w.gx + c * (ALIEN_W + GAP_X)
          const ay = w.gy + r * (ALIEN_H + GAP_Y)
          if (b.x > ax && b.x < ax + ALIEN_W && b.y > ay && b.y < ay + ALIEN_H) {
            w.aliens[r][c] = false
            w.score += ROW_POINTS[r] ?? 10
            hit = true
            sfx.explode()
            break outer
          }
        }
      }
      if (hit) w.bullets.splice(i, 1)
    }

    // enemy bullets vs ship
    if (w.inv <= 0) {
      const i = w.eBullets.findIndex(
        (b) => b.x > w.px - SHIP_W / 2 && b.x < w.px + SHIP_W / 2 && b.y > SHIP_Y - SHIP_H && b.y < SHIP_Y + 8,
      )
      if (i >= 0) {
        w.eBullets.splice(i, 1)
        loseLife(w)
      }
    }

    // aliens reach the ship line → game over (classic invasion rule)
    let lowest = -1
    for (let r = 0; r < ROWS; r++) {
      if (w.aliens[r].some(Boolean)) lowest = r
    }
    if (lowest >= 0 && w.gy + lowest * (ALIEN_H + GAP_Y) + ALIEN_H >= SHIP_Y - SHIP_H) {
      finish()
      draw()
      return
    }

    // wave cleared → next wave (keep lives/score/position)
    if (aliveCount(w) === 0) {
      worldRef.current = { ...freshWorld(w.wave + 1), lives: w.lives, score: w.score + 100, px: w.px }
      setWave(w.wave + 1)
      sfx.waveClear()
    }

    const cur = worldRef.current
    if (cur.score !== scoreRef.current) {
      scoreRef.current = cur.score
      setScore(cur.score)
    }

    draw()
    rafRef.current = requestAnimationFrame(step)
  }, [draw, finish, loseLife])

  const start = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    worldRef.current = freshWorld()
    scoreRef.current = 0
    setScore(0)
    setLives(3)
    setWave(1)
    setIsNewBest(false)
    setSubmitting(false)
    setSubmitted(false)
    setPhaseSync('playing')
    draw()
    rafRef.current = requestAnimationFrame(step)
  }, [draw, setPhaseSync, step])

  const togglePause = useCallback(() => {
    if (phaseRef.current === 'playing') {
      cancelAnimationFrame(rafRef.current)
      worldRef.current.firing = false
      setPhaseSync('paused')
    } else if (phaseRef.current === 'paused') {
      setPhaseSync('playing')
      rafRef.current = requestAnimationFrame(step)
    }
  }, [setPhaseSync, step])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const w = worldRef.current
      const down = e.type === 'keydown'
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') w.left = down
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') w.right = down
      if ((e.key === ' ' || e.key === 'ArrowUp') && down) {
        e.preventDefault()
        if (phaseRef.current === 'ready') start()
        else w.firing = true
      }
      if ((e.key === ' ' || e.key === 'ArrowUp') && !down) w.firing = false
      if (e.key.toLowerCase() === 'p' && down) togglePause()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKey)
    }
  }, [start, togglePause])

  useEffect(() => () => cancelAnimationFrame(rafRef.current), [])

  const pointerMove = (clientX: number) => {
    const canvas = canvasRef.current
    if (!canvas || phaseRef.current !== 'playing') return
    const rect = canvas.getBoundingClientRect()
    const x = ((clientX - rect.left) / rect.width) * W
    worldRef.current.px = Math.max(SHIP_W / 2, Math.min(W - SHIP_W / 2, x))
  }

  const toggleMute = () => {
    const next = !muted
    setMuted(next)
    setMutedState(next)
  }

  const handleSubmit = async (nickname: string) => {
    const name = nickname.trim()
    if (!name || submitting) return
    setSubmitting(true)
    setNickname(name)
    const ok = await submitScore({
      gameId: 'alien-shooter',
      playerId: getPlayerId(),
      nickname: name,
      score: scoreRef.current,
    })
    setSubmitting(false)
    if (ok) setSubmitted(true)
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:px-8">
        <div className="mb-4 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <ArrowLeft size={16} />
            {t('games.actions.backToHub')}
          </Link>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? t('games.audio.unmute') : t('games.audio.mute')}
              title={muted ? t('games.audio.unmute') : t('games.audio.mute')}
              className="inline-flex items-center rounded-lg p-2 text-sky-700 transition hover:bg-sky-500/10 dark:text-sky-300"
            >
              {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
            <button
              type="button"
              onClick={togglePause}
              disabled={phase !== 'playing' && phase !== 'paused'}
              aria-label={phase === 'paused' ? t('games.pause.resume') : t('games.pause.pause')}
              title={phase === 'paused' ? t('games.pause.resume') : t('games.pause.pause')}
              className="inline-flex items-center rounded-lg p-2 text-sky-700 transition hover:bg-sky-500/10 disabled:opacity-40 dark:text-sky-300"
            >
              {phase === 'paused' ? <Play size={15} /> : <Pause size={15} />}
            </button>
            <button
              type="button"
              onClick={() => setShowLeaderboard(true)}
              aria-label={t('games.aliens.highScores')}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-500/10 dark:text-sky-300"
            >
              <Trophy size={15} />
              <span className="hidden sm:inline">{t('games.aliens.highScores')}</span>
            </button>
          </div>
        </div>

        <div className="mb-4 flex h-9 items-center justify-between gap-2 text-sm">
          <span className="min-w-0 truncate font-semibold">
            {t('games.aliens.score')}: {score}
            <span className="ml-3 text-slate-500 dark:text-slate-400">
              {t('games.aliens.wave')}: {wave} · {t('games.aliens.lives')}: {lives}
            </span>
          </span>
          <div className="flex items-center whitespace-nowrap gap-3">
            <span className="text-slate-500 dark:text-slate-400">
              {t('games.aliens.best')}: {best}
            </span>
            <button
              type="button"
              onClick={start}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw size={14} />
              {t('games.aliens.newGame')}
            </button>
          </div>
        </div>

        <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
          {t('games.aliens.instructions')}
        </p>

        <div className="relative mx-auto w-full max-w-[480px]">
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            onPointerMove={(e) => pointerMove(e.clientX)}
            onPointerDown={(e) => {
              if (phaseRef.current === 'ready') {
                start()
                return
              }
              pointerMove(e.clientX)
              worldRef.current.firing = true
            }}
            onPointerUp={() => {
              worldRef.current.firing = false
            }}
            onPointerLeave={() => {
              worldRef.current.firing = false
            }}
            className="aspect-[4/3] w-full touch-none rounded-2xl bg-slate-950"
          />

          {phase === 'ready' && (
            <button
              type="button"
              onClick={start}
              className="absolute inset-0 flex items-center justify-center rounded-2xl bg-slate-950/70 backdrop-blur-sm"
            >
              <span className="rounded-xl bg-slate-200 px-6 py-3 text-lg font-bold text-slate-900">
                {t('games.aliens.tapToStart')}
              </span>
            </button>
          )}

          <PauseOverlay open={phase === 'paused'} onResume={togglePause} />

          {phase === 'over' && (
            <GameOverModal
              score={score}
              isNewBest={isNewBest}
              submitting={submitting}
              submitted={submitted}
              defaultNickname={getNickname() ?? ''}
              onSubmit={handleSubmit}
              onPlayAgain={start}
              onShowLeaderboard={() => setShowLeaderboard(true)}
            />
          )}
        </div>

        <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
          <span className="hidden sm:inline">{t('games.aliens.controlsDesktop')}</span>
          <span className="sm:hidden">{t('games.aliens.controlsTouch')}</span>
        </p>
      </main>

      {showLeaderboard && (
        <LeaderboardModal
          gameId="alien-shooter"
          title={t('games.titles.alien-shooter.name')}
          onClose={() => setShowLeaderboard(false)}
        />
      )}
    </div>
  )
}
