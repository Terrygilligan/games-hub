import { Link } from 'react-router-dom'
import { ALargeSmall, Bomb, BookOpen, Brain, BrickWall, Calculator, Columns4, Crosshair, Gamepad2, GraduationCap, Grid3x3, Hash, Heart, Keyboard, Layers, LayoutGrid, Play, Puzzle, Rocket, Search, Trophy, Type, Waypoints, Worm, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { GameMetadata } from '../types'
import { useTranslation } from '../../../i18n'
import { isFavorite, toggleFavorite } from '../favorites'
import { getPersonalBest } from '../services/personalBest'
import { WHATS_NEW, whatsNewActive } from '../whatsNew'

export const ICONS: Record<string, LucideIcon> = {
  worm: Worm,
  'layout-grid': LayoutGrid,
  bomb: Bomb,
  'book-open': BookOpen,
  type: Type,
  waypoints: Waypoints,
  hash: Hash,
  puzzle: Puzzle,
  layers: Layers,
  zap: Zap,
  calculator: Calculator,
  brain: Brain,
  'brick-wall': BrickWall,
  keyboard: Keyboard,
  'graduation-cap': GraduationCap,
  'columns-4': Columns4,
  'grid-3x3': Grid3x3,
  crosshair: Crosshair,
  rocket: Rocket,
  'a-large-small': ALargeSmall,
  search: Search,
}

interface GameCardProps {
  game: GameMetadata
  onShowLeaderboard: (game: GameMetadata) => void
}

export default function GameCard({ game, onShowLeaderboard }: GameCardProps) {
  const { t } = useTranslation()
  const Icon = ICONS[game.icon] ?? Gamepad2
  const playable = game.status === 'available' && Boolean(game.route)
  const fav = isFavorite(game.id)
  const isNew = whatsNewActive() && WHATS_NEW.gameIds.includes(game.id)
  const best = getPersonalBest(game.id)

  return (
    <div className="group relative flex flex-col rounded-2xl border border-slate-200 bg-white transition hover:border-slate-600 hover:bg-slate-200/70 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/60">
      {isNew && (
        <span className="absolute left-3 top-3 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-amber-700 dark:text-amber-400">
          {t('games.hub.newBadge')}
        </span>
      )}
      <button
        type="button"
        onClick={() => toggleFavorite(game.id)}
        aria-label={fav ? t('games.nav.favRemove') : t('games.nav.favAdd')}
        title={fav ? t('games.nav.favRemove') : t('games.nav.favAdd')}
        className={`absolute right-3 top-3 rounded-lg p-1.5 transition ${
          fav
            ? 'text-rose-500'
            : 'text-slate-400 hover:text-rose-400 dark:text-slate-600 dark:hover:text-rose-400'
        }`}
      >
        <Heart size={16} fill={fav ? 'currentColor' : 'none'} />
      </button>
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-200 text-sky-700 transition group-hover:bg-sky-500/10 dark:bg-slate-800 dark:text-sky-300">
          <Icon size={22} />
        </div>
        <h3 className="text-base font-semibold">{t(game.titleKey)}</h3>
        <p className="mt-1 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {t(game.descriptionKey)}
        </p>
        {best !== null && (
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
            <Trophy size={12} />
            {t('games.scores.yourBest')}: {best.toLocaleString()}
          </p>
        )}
        <div className="mt-4 flex items-center gap-2">
          {playable && game.route ? (
            <>
              <Link
                to={game.route}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3 py-2 text-sm font-medium text-white transition hover:bg-sky-600"
              >
                <Play size={15} />
                {t('games.actions.playNow')}
              </Link>
              <button
                type="button"
                onClick={() => onShowLeaderboard(game)}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-500/10 dark:text-sky-300"
              >
                <Trophy size={15} />
                {t('games.actions.viewLeaderboard')}
              </button>
            </>
          ) : (
            <span className="inline-flex items-center rounded-lg bg-rose-500/15 px-3 py-2 text-sm font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
              {t('games.hub.comingSoon')}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
