/**
 * Small looping ASCII animations for the CV. Each frame is a list of lines plus
 * a mask of the same shape, where '1' marks characters drawn highlighted.
 */
export type IconFrame = { lines: string[]; mask: string[] }
export type IconName = 'brain' | 'cnn' | 'review' | 'cloud'

const blank = (lines: string[]) => lines.map((l) => ' '.repeat(l.length))
const setMask = (mask: string[], row: number, col: number, len = 1) => {
  const r = mask[row]
  if (r === undefined) return
  mask[row] = r.slice(0, col) + '1'.repeat(Math.max(0, Math.min(len, r.length - col))) + r.slice(col + len)
}
const pad = (lines: string[]) => {
  const w = Math.max(...lines.map((l) => l.length))
  return lines.map((l) => l.padEnd(w))
}

// Side view, front to the left: folds on top, temporal lobe below, cerebellum and stem at the back.
const BRAIN = pad([
  '          _.-~~~~~-.~~~~-._',
  '      .-~~ .-~~-. ( .~~. ) ~-.',
  "    .' .~~(  .-. '~' .-. '~.  '.",
  "   / .'  .-~'  '~-. (   '.  )   \\",
  "  | (  .~  .-~~-.   '~'  .-~'  .-|",
  "  |  '~ .-'  .-. '~-.  .'  .-~'  |",
  "   \\ .-~  .~'   '~.  '~  .'  .-~/",
  "    '-._.'  .-~~-. '-._.-~~-.(====)",
  "        '~-.___.-~~-.  \\  \\ (======)",
  "                       \\  \\ '===='",
  '                        \\__\\',
])

/** An MRI-style scan line sweeps across the brain, then pauses. */
function brain(tick: number): IconFrame {
  const w = BRAIN[0].length
  const period = w + 18
  const x = (tick % period) - 2
  const mask = blank(BRAIN)
  for (let r = 0; r < BRAIN.length; r++) {
    for (let c = Math.max(0, x - 1); c <= Math.min(w - 1, x + 1); c++) {
      if (BRAIN[r][c] !== ' ') setMask(mask, r, c)
    }
  }
  return { lines: BRAIN, mask }
}

const RAMP = ' .:+#'
const IN = 7
const OUT = IN - 2
// A bright blob, slightly off centre: the "lesion" the network finds.
const image = Array.from({ length: IN }, (_, y) =>
  Array.from({ length: IN }, (_, x) => Math.min(1, Math.max(0, 1.3 * (1 - Math.hypot(x - 3.6, y - 2.8) / 3.6)))),
)
const conv = (x: number, y: number) => {
  let s = 0
  for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) s += image[y + dy][x + dx]
  return Math.min(1, (s / 9) * 1.5)
}
const ch = (v: number) => RAMP[Math.min(RAMP.length - 1, Math.round(v * (RAMP.length - 1)))]

/** A 3×3 kernel slides over a small scan, filling the feature map; then the output lights up. */
function cnn(tick: number): IconFrame {
  const steps = OUT * OUT
  const t = tick % (steps + 14)
  const k = Math.min(t, steps - 1)
  const kx = k % OUT
  const ky = Math.floor(k / OUT)
  const done = t >= steps
  const lines: string[] = []
  const mask: string[] = []
  const row0 = 0
  for (let r = 0; r < IN; r++) {
    let line = ''
    let m = ''
    // input
    for (let x = 0; x < IN; x++) {
      const y = r - row0
      const v = y >= 0 && y < IN ? ch(image[y][x]) : ' '
      const inKernel = !done && y >= ky && y < ky + 3 && x >= kx && x < kx + 3
      line += v + ' '
      m += inKernel ? '11' : '00'
    }
    line += r - row0 === 3 ? ' -> ' : '    '
    m += '0000'
    // feature map
    for (let x = 0; x < OUT; x++) {
      const y = r - row0 - 1
      let v = ' '
      let hi = false
      if (y >= 0 && y < OUT) {
        const idx = y * OUT + x
        v = idx < k || done || idx === k ? ch(conv(x, y)) : '·'
        hi = !done && idx === k
      }
      line += v + ' '
      m += hi ? '10' : '00'
    }
    line += r - row0 === 3 ? '-> ' : '   '
    m += '000'
    // output
    const outRow = r - row0
    if (outRow >= 2 && outRow <= 4) {
      const node = 'o'
      const label = outRow === 3 ? ' tumour' : ''
      line += node + label
      m +=
        (done && (outRow === 3 || t % 2 === 0) ? '1' : '0') +
        (done && outRow === 3 ? '1'.repeat(label.length) : '0'.repeat(label.length))
    }
    lines.push(line)
    mask.push(m)
  }
  return { lines: pad(lines), mask: pad(mask).map((l) => l.replace(/ /g, '0')) }
}

const REVIEW = pad([
  '.--------------------------------------.',
  '| review results              [ send ] |',
  '|--------------------------------------|',
  '| [ ] volumetry                        |',
  '| [ ] lesions                          |',
  '| [ ] tumour                           |',
  "'--------------------------------------'",
  '          |                   |',
  '         RIS                 PACS',
])
const SEND = REVIEW[1].indexOf('[ send ]')
const OK_COL = 33
const WIRES = [10, 30]

/** Results get ticked off one by one, then sent on to RIS and PACS. */
function review(tick: number): IconFrame {
  const t = tick % 44
  const lines = [...REVIEW]
  const mask = blank(REVIEW)
  const ticked = Math.min(3, Math.floor(t / 6))
  for (let i = 0; i < 3; i++) {
    const r = 3 + i
    if (i < ticked) {
      lines[r] = lines[r].slice(0, 3) + 'x' + lines[r].slice(4, OK_COL) + 'ok' + lines[r].slice(OK_COL + 2)
    }
    if (i === ticked - 1 && t < 20) setMask(mask, r, 2, 3)
  }
  if (t >= 18 && t < 24) setMask(mask, 1, SEND, 8)
  if (t >= 22 && t < 30) for (const col of WIRES) setMask(mask, 7, col)
  if (t >= 26 && t < 34) {
    setMask(mask, 8, REVIEW[8].indexOf('RIS'), 3)
    setMask(mask, 8, REVIEW[8].indexOf('PACS'), 4)
  }
  return { lines, mask }
}

const CLOUD = [
  '             .--.           .--.',
  '        .-(      )-.   .-(      )-.',
  '      (_____________________________)',
]
const STACK = [
  '        |           |           |',
  '        |           |           |',
  '  .-----------.-----------.-----------.',
  '  |    api    |    db     |    ui     |',
  "  '-----------'-----------'-----------'",
]
const PIPES = [8, 20, 32]
const LABELS = ['api', 'db', 'ui'].map((l) => [STACK[3].indexOf(l), l.length])

/** The cloud drifts a little while requests flow down into api, db and ui. */
function cloud(tick: number): IconFrame {
  const drift = Math.round(Math.sin(tick * 0.12) * 1.5)
  const top = CLOUD.map((l) => (drift >= 0 ? ' '.repeat(drift) + l : l.slice(-drift)))
  const lines = pad([...top, ...STACK])
  const mask = blank(lines)
  const t = tick % 24
  const which = Math.floor(t / 8)
  const step = t % 8
  const col = PIPES[which]
  if (step < 2) {
    lines[3 + step] = lines[3 + step].slice(0, col) + '*' + lines[3 + step].slice(col + 1)
    setMask(mask, 3 + step, col)
  } else if (step < 6) {
    setMask(mask, 6, LABELS[which][0], LABELS[which][1])
  }
  return { lines, mask }
}

/** `ms` is the time per frame; `still` is the frame shown under reduced motion. */
export const ICONS: Record<IconName, { frame: (tick: number) => IconFrame; ms: number; still: number }> = {
  brain: { frame: brain, ms: 90, still: 0 },
  cnn: { frame: cnn, ms: 160, still: OUT * OUT + 1 },
  review: { frame: review, ms: 140, still: 34 },
  cloud: { frame: cloud, ms: 120, still: 6 },
}
