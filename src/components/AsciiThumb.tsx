import { useEffect, useMemo, useState } from 'react'

const RAMP = ' .·:-=+*#%'
const COLS = 56
const ROWS = 6

// One pattern per card: [fx, fy, speed, warpX, warpY, warp, kind]
const PARAMS: number[][] = [
  [0.22, 0.6, 0.9, 0.1, 0.7, 1.6, 0],
  [0, 0, 0.8, 0, 0, 0, 1],
  [0.3, 0.9, 0.7, 0.11, 0.5, 1.2, 0],
  [0.12, 1.4, 1.1, 0.25, 0.9, 2.2, 0],
  [0, 0, 0.6, 0, 0, 0, 2],
  [0.4, 0.3, 0.6, 0.05, 1.3, 1.0, 0],
]

function render(index: number, tick: number) {
  const p = PARAMS[index % PARAMS.length]
  const tt = tick * 0.18 + index * 3.1
  const lines: string[] = []
  for (let y = 0; y < ROWS; y++) {
    let line = ''
    for (let x = 0; x < COLS; x++) {
      let v: number
      if (p[6] === 1) {
        const d = Math.hypot((x - 28) / 2.2, y - 2.5)
        v = (0.5 + 0.5 * Math.sin(d * 1.1 - tt * 2.2)) * Math.max(0, 1 - d / 14)
      } else if (p[6] === 2) {
        const gx = Math.sin(x * 0.35 + tt)
        const gy = Math.sin(y * 1.1 - tt * 0.7)
        v = (0.5 + 0.5 * Math.sin((gx + gy) * 2.2 + tt)) * (0.5 + 0.5 * Math.sin(x * 0.08 + tt * 0.5))
      } else {
        v = 0.5 + 0.5 * Math.sin(x * p[0] + y * p[1] + tt * p[2] + Math.sin(x * p[3] - y * p[4] + tt) * p[5])
        v *= v
      }
      line += RAMP.charAt(Math.min(RAMP.length - 1, (v * RAMP.length) | 0))
    }
    lines.push(line)
  }
  return lines.join('\n')
}

/** A small ASCII pattern that animates while `active`. */
export function AsciiThumb({ index, active }: { index: number; active: boolean }) {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (!active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setTick((t) => t + 1), 70)
    return () => window.clearInterval(id)
  }, [active])
  const art = useMemo(() => render(index, tick), [index, tick])
  return (
    <pre
      aria-hidden="true"
      className={`m-0 h-[78px] overflow-hidden font-mono text-[11px] leading-[13px] transition-colors duration-300 ${active ? 'text-accent' : 'text-art'}`}
    >
      {art}
    </pre>
  )
}
