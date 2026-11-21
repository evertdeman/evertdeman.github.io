import { useEffect, useRef, useState } from 'react'

const NOISE = ':-=+*#%@'
const VALUE_WIDTH = 14
const HOLD = 20 // ticks showing the original header
const SCRAMBLE = 14 // ticks each character spends as noise
const LOOP = 130

type Row = { tag: string; name: string; before: string; after: string; action: string }

// Made-up header. Only identifying fields change, the rest is kept as is.
const ROWS: Row[] = [
  { tag: '0010,0010', name: 'PatientName', before: 'DOE^JANE', after: 'ANONYMOUS', action: 'replace' },
  { tag: '0010,0020', name: 'PatientID', before: '4821-7730', after: 'ANON-0001', action: 'replace' },
  { tag: '0010,0030', name: 'PatientBirthDate', before: '19640312', after: '', action: 'remove' },
  { tag: '0008,0080', name: 'InstitutionName', before: 'CITY GENERAL', after: '', action: 'remove' },
  { tag: '0008,1030', name: 'StudyDescription', before: 'MR BRAIN', after: 'MR BRAIN', action: 'keep' },
  { tag: '0008,0060', name: 'Modality', before: 'MR', after: 'MR', action: 'keep' },
]

/** Tick at which a character starts scrambling: a sweep down the rows and along each value. */
const startOf = (row: number, col: number) => HOLD + row * 6 + col * 1.5

const hash = (a: number, b: number, c: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453
  return x - Math.floor(x)
}

type Segment = { text: string; noise: boolean }

function valueSegments(rowIndex: number, row: Row, t: number): { segments: Segment[]; done: boolean } {
  const before = row.before.padEnd(VALUE_WIDTH)
  const after = row.after.padEnd(VALUE_WIDTH)
  if (row.before === row.after) return { segments: [{ text: before, noise: false }], done: t >= startOf(rowIndex, 0) }
  const segments: Segment[] = []
  for (let c = 0; c < VALUE_WIDTH; c++) {
    const start = startOf(rowIndex, c)
    const noise = t >= start && t < start + SCRAMBLE
    const ch = t < start ? before[c] : noise ? NOISE[(hash(rowIndex, c, t) * NOISE.length) | 0] : after[c]
    const last = segments[segments.length - 1]
    if (last && last.noise === noise) last.text += ch
    else segments.push({ text: ch, noise })
  }
  return { segments, done: t >= startOf(rowIndex, VALUE_WIDTH - 1) + SCRAMBLE }
}

/** A DICOM header being anonymized: identifying values dissolve into ASCII noise, then settle. */
export function AnonThumb({ active }: { active: boolean }) {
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
    const id = window.setInterval(() => setTick((t) => (t + 1) % LOOP), 70)
    return () => window.clearInterval(id)
  }, [visible, reduced])

  // Reduced motion: just show the anonymized result.
  const t = reduced ? LOOP - 1 : tick

  return (
    // Text scales with the card's width (cqi), so the header fills wide cards too.
    <div ref={ref} aria-hidden="true" className="@container">
      <div className="flex h-[7.2em] justify-center overflow-hidden font-mono text-[clamp(10px,2.4cqi,17px)] leading-[1.2] whitespace-pre">
        <div className={`transition-colors duration-300 ${active ? 'text-muted' : 'text-art'}`}>
          {ROWS.map((row, r) => {
            const { segments, done } = valueSegments(r, row, t)
            return (
              <div key={row.tag}>
                {/* tag numbers don't fit on phones */}
                <span className="hidden sm:inline">{`(${row.tag})   `}</span>
                {row.name.padEnd(20)}
                {segments.map((s, i) => (
                  <span
                    key={i}
                    className={s.noise ? `ca-text ${active ? 'text-fg' : 'text-dim'}` : active ? 'text-fg' : 'text-dim'}
                  >
                    {s.text}
                  </span>
                ))}
                {'    '}
                <span className={`transition-opacity duration-300 ${done ? 'opacity-100' : 'opacity-0'}`}>
                  {row.action.padEnd(7)}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
