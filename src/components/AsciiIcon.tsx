import { useEffect, useRef, useState } from 'react'
import { ICONS, type IconName } from '../lib/asciiIcons'

/** Width of one JetBrains Mono character, in em. */
const MONO_ADVANCE = 0.6
const LINE_HEIGHT = 1.3

/** Splits a line into runs of plain and highlighted characters. */
function runs(line: string, mask: string) {
  const out: { text: string; hi: boolean }[] = []
  for (let i = 0; i < line.length; i++) {
    const hi = mask[i] === '1'
    const last = out[out.length - 1]
    if (last && last.hi === hi) last.text += line[i]
    else out.push({ text: line[i], hi })
  }
  return out
}

/** A small looping ASCII animation. Runs only while on screen; shows one still frame for reduced motion. */
export function AsciiIcon({ name, current }: { name: IconName; current?: boolean }) {
  const icon = ICONS[name]
  const ref = useRef<HTMLDivElement>(null)
  const [tick, setTick] = useState(0)
  const [visible, setVisible] = useState(false)
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!visible || reduced) return
    const id = window.setInterval(() => setTick((t) => t + 1), icon.ms)
    return () => window.clearInterval(id)
  }, [visible, reduced, icon.ms])

  const { lines, mask } = icon.frame(reduced ? icon.still : tick)
  return (
    // The panel grows with the screen height; the drawing scales to fill its width (cqi) or height (cqb).
    <div
      ref={ref}
      aria-hidden="true"
      style={{ height: 'clamp(188px, calc(100dvh - 712px), 460px)', containerType: 'size' }}
      className="flex items-center justify-center overflow-hidden rounded-xl border border-line bg-surface px-5"
    >
      <pre
        style={{
          fontSize: `min(18px, ${(100 / (lines[0].length * MONO_ADVANCE)).toFixed(3)}cqi, ${(85 / (lines.length * LINE_HEIGHT)).toFixed(3)}cqb)`,
        }}
        className={`m-0 font-mono leading-[1.3] [--ca-scale:0.6] ${current ? 'text-muted' : 'text-dim'}`}
      >
        {lines.map((line, r) => (
          <span key={r} className="block">
            {runs(line, mask[r]).map((run, i) =>
              run.hi ? (
                <span key={i} className="ca-text text-fg">
                  {run.text}
                </span>
              ) : (
                run.text
              ),
            )}
          </span>
        ))}
      </pre>
    </div>
  )
}
