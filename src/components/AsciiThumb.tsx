import { useEffect, useState } from 'react'

const RAMP = ' .·:-=+*#%'

// One pattern per card: [fx, fy, speed, warpX, warpY, warp, kind]
const PARAMS: number[][] = [
  [0.22, 0.6, 0.9, 0.1, 0.7, 1.6, 0],
  [0, 0, 0.8, 0, 0, 0, 1],
  [0.3, 0.9, 0.7, 0.11, 0.5, 1.2, 0],
  [0.12, 1.4, 1.1, 0.25, 0.9, 2.2, 0],
  [0, 0, 0.6, 0, 0, 0, 2],
  [0.4, 0.3, 0.6, 0.05, 1.3, 1.0, 0],
]

function render(index: number, tick: number, rows: number, cols: number) {
  const p = PARAMS[index % PARAMS.length]
  const tt = tick * 0.18 + index * 3.1
  const lines: string[] = []
  for (let y = 0; y < rows; y++) {
    let line = ''
    for (let x = 0; x < cols; x++) {
      let v: number
      if (p[6] === 1) {
        const d = Math.hypot((x - cols / 2) / 2.2, y - (rows - 1) / 2)
        v = (0.5 + 0.5 * Math.sin(d * 1.1 - tt * 2.2)) * Math.max(0, 1 - d / Math.max(14, rows * 1.1))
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
export function AsciiThumb({
  index,
  active,
  rows = 6,
  cols = 56,
}: {
  index: number
  active: boolean
  rows?: number
  cols?: number
}) {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (!active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setTick((t) => t + 1), 70)
    return () => window.clearInterval(id)
  }, [active])
  return (
    // Centered flex child, so a pattern wider than the box is cropped evenly on both sides.
    <div aria-hidden="true" className="flex justify-center overflow-hidden" style={{ height: rows * 13 }}>
      <pre
        className={`m-0 shrink-0 font-mono text-[11px] leading-[13px] transition-colors duration-300 ${active ? 'text-fg ca-text' : 'text-art'}`}
      >
        {render(index, tick, rows, cols)}
      </pre>
    </div>
  )
}
