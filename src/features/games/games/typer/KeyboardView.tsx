import { KEY_ROWS, fingerOf, handOf } from './course'
import type { CourseLayout, Finger } from './course'
import { useTranslation } from '../../../../i18n'

// On-screen keyboard: keys tinted by the finger that owns them, the next
// character's key highlighted, and the opposite-hand Shift lit when the
// char needs it.
const ZONE: Record<Exclude<Finger, 'th'>, string> = {
  lp: 'bg-rose-500/25 border-rose-400/50 text-rose-900 dark:text-rose-200',
  rp: 'bg-rose-500/25 border-rose-400/50 text-rose-900 dark:text-rose-200',
  lr: 'bg-orange-500/25 border-orange-400/50 text-orange-900 dark:text-orange-200',
  rr: 'bg-orange-500/25 border-orange-400/50 text-orange-900 dark:text-orange-200',
  lm: 'bg-amber-500/25 border-amber-400/50 text-amber-900 dark:text-amber-200',
  rm: 'bg-amber-500/25 border-amber-400/50 text-amber-900 dark:text-amber-200',
  li: 'bg-emerald-500/25 border-emerald-400/50 text-emerald-900 dark:text-emerald-200',
  ri: 'bg-emerald-500/25 border-emerald-400/50 text-emerald-900 dark:text-emerald-200',
}

const SWATCH: Record<string, string> = {
  lp: 'bg-rose-400',
  lr: 'bg-orange-400',
  lm: 'bg-amber-400',
  li: 'bg-emerald-400',
  th: 'bg-sky-400',
}

interface Props {
  layout: CourseLayout
  nextChar: string | null
}

export default function KeyboardView({ layout, nextChar }: Props) {
  const { t } = useTranslation()
  const resolved = nextChar === ' ' ? { pos: ' ', shift: false } : nextChar ? layout.resolve(nextChar) : null
  const shiftSide = resolved?.shift ? (handOf(fingerOf(resolved.pos)) === 'left' ? 'right' : 'left') : null

  const keyCls = (pos: string, active: boolean) =>
    `flex h-9 flex-1 items-center justify-center rounded-md border text-xs font-bold transition sm:h-10 sm:text-sm ${
      active
        ? 'scale-110 border-sky-400 bg-sky-500 text-white shadow-md shadow-sky-500/40'
        : ZONE[fingerOf(pos) as Exclude<Finger, 'th'>]
    }`

  return (
    <div className="w-full select-none">
      <div className="flex flex-col gap-1 rounded-xl bg-slate-200/70 p-2 dark:bg-slate-800/70">
        {KEY_ROWS.map((row, ri) => (
          <div key={ri} className="flex gap-1" style={{ paddingLeft: `${ri * 0.9}rem`, paddingRight: `${ri * 0.4}rem` }}>
            {ri === 3 && (
              <span
                className={`flex h-9 w-14 items-center justify-center rounded-md border text-[10px] font-bold transition sm:h-10 ${
                  shiftSide === 'left'
                    ? 'border-sky-400 bg-sky-500 text-white shadow-md shadow-sky-500/40'
                    : 'border-slate-400/50 bg-slate-300/50 text-slate-500 dark:bg-slate-700/50 dark:text-slate-400'
                }`}
              >
                {t('games.course.shift')}
              </span>
            )}
            {[...row].map((pos) => (
              <span key={pos} className={keyCls(pos, resolved?.pos === pos)}>
                {layout.keyChar(pos).toUpperCase()}
              </span>
            ))}
            {ri === 3 && (
              <span
                className={`flex h-9 w-14 items-center justify-center rounded-md border text-[10px] font-bold transition sm:h-10 ${
                  shiftSide === 'right'
                    ? 'border-sky-400 bg-sky-500 text-white shadow-md shadow-sky-500/40'
                    : 'border-slate-400/50 bg-slate-300/50 text-slate-500 dark:bg-slate-700/50 dark:text-slate-400'
                }`}
              >
                {t('games.course.shift')}
              </span>
            )}
          </div>
        ))}
        <div className="flex justify-center px-10">
          <span
            className={`h-9 w-2/3 rounded-md border transition sm:h-10 ${
              resolved?.pos === ' '
                ? 'border-sky-400 bg-sky-500 shadow-md shadow-sky-500/40'
                : 'border-slate-400/50 bg-slate-300/50 dark:bg-slate-700/50'
            }`}
          />
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] text-slate-500 dark:text-slate-400">
        {(['lp', 'lr', 'lm', 'li', 'th'] as const).map((f) => (
          <span key={f} className="inline-flex items-center gap-1">
            <span className={`h-2.5 w-2.5 rounded-sm ${SWATCH[f]}`} />
            {t(`games.course.fingers.${f}`)}
          </span>
        ))}
      </div>
    </div>
  )
}
