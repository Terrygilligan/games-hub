// The letter board. Pointer-drag draws an 8-direction snapped selection;
// a same-cell release instead arms tap-two-points mode (tap start, tap end).
// Cells are pointer-events-none — the container does all hit math from
// client coords so drags keep tracking between cells.
import { useState } from 'react'
import { lineCells } from './generator'
import type { Cell } from './generator'

interface Props {
  size: number
  grid: string[][]
  foundCells: ReadonlySet<string> // 'r,c' keys of already-found words
  disabled?: boolean
  onSelect: (word: string) => void
}

const key = (c: Cell) => `${c.r},${c.c}`

export default function WordSearchGrid({ size, grid, foundCells, disabled, onSelect }: Props) {
  const [anchor, setAnchor] = useState<Cell | null>(null)
  const [current, setCurrent] = useState<Cell | null>(null)
  const [tapAnchor, setTapAnchor] = useState<Cell | null>(null)

  const cellAt = (e: React.PointerEvent<HTMLDivElement>): Cell | null => {
    const rect = e.currentTarget.getBoundingClientRect()
    const c = Math.floor(((e.clientX - rect.left) / rect.width) * size)
    const r = Math.floor(((e.clientY - rect.top) / rect.height) * size)
    if (r < 0 || r >= size || c < 0 || c >= size) return null
    return { r, c }
  }

  const selected =
    anchor && current
      ? new Set(lineCells(anchor, current, size).map(key))
      : tapAnchor
        ? new Set([key(tapAnchor)])
        : new Set<string>()

  const lettersOf = (cells: Cell[]) => cells.map((c) => grid[c.r]![c.c]).join('')

  const resolve = (from: Cell, to: Cell) => {
    if (from.r === to.r && from.c === to.c) return
    onSelect(lettersOf(lineCells(from, to, size)))
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return
    const cell = cellAt(e)
    if (!cell) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setAnchor(cell)
    setCurrent(cell)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!anchor || disabled) return
    const cell = cellAt(e)
    if (cell) {
      setCurrent(cell)
      if (cell.r !== anchor.r || cell.c !== anchor.c) setTapAnchor(null)
    }
  }

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return
    const down = anchor
    const cell = cellAt(e)
    setAnchor(null)
    setCurrent(null)
    if (!down || !cell) return
    if (cell.r !== down.r || cell.c !== down.c) {
      resolve(down, cell)
      setTapAnchor(null)
    } else if (tapAnchor && (tapAnchor.r !== cell.r || tapAnchor.c !== cell.c)) {
      resolve(tapAnchor, cell)
      setTapAnchor(null)
    } else {
      setTapAnchor(tapAnchor ? null : cell)
    }
  }

  const onPointerCancel = () => {
    setAnchor(null)
    setCurrent(null)
  }

  const fontCls = size >= 12 ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      className="grid touch-none select-none gap-px rounded-xl bg-slate-200 p-px dark:bg-slate-800"
      style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
    >
      {grid.map((row, r) =>
        row.map((ch, c) => {
          const k = `${r},${c}`
          const found = foundCells.has(k)
          const sel = selected.has(k)
          return (
            <div
              key={k}
              className={`pointer-events-none flex aspect-square items-center justify-center rounded-[3px] font-semibold transition-colors ${fontCls} ${
                sel
                  ? 'bg-sky-500/40 text-sky-900 dark:text-sky-100'
                  : found
                    ? 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                    : 'bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              {ch}
            </div>
          )
        }),
      )}
    </div>
  )
}
