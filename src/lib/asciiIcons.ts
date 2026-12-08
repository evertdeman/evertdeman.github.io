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
const ch = (v: number) => RAMP[Math.min(RAMP.length - 1, Math.max(0, Math.round(v * (RAMP.length - 1))))]
// A 5×5 "scan" with a bright blob, and what a 3×3 averaging kernel makes of it.
const IMG = Array.from({ length: 5 }, (_, y) =>
  Array.from({ length: 5 }, (_, x) => Math.min(1, Math.max(0, 1.35 * (1 - Math.hypot(x - 2.3, y - 1.8) / 2.6)))),
)
const CONV = Array.from({ length: 3 }, (_, y) =>
  Array.from({ length: 3 }, (_, x) => {
    let s = 0
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) s += IMG[y + j][x + i]
    return Math.min(1, (s / 9) * 1.6)
  }),
)
const CNN_W = 44
const CNN_H = 7
const CNN_LOOP = 38
const KERNEL_STEPS = 9

/**
 * A small convolutional network: a kernel slides over the input and fills the first
 * stack of feature maps, then the smaller second stack, the dense layer and the label light up.
 */
function cnn(tick: number): IconFrame {
  const g = Array.from({ length: CNN_H }, () => Array<string>(CNN_W).fill(' '))
  const m = Array.from({ length: CNN_H }, () => Array<string>(CNN_W).fill('0'))
  const put = (x: number, y: number, c: string, hi = false) => {
    if (y < 0 || y >= CNN_H || x < 0 || x >= CNN_W) return
    g[y][x] = c
    if (hi) m[y][x] = '1'
  }
  // A box with an empty inside, drawn over whatever is behind it.
  const box = (x: number, y: number, iw: number, ih: number, hi = false) => {
    for (let j = 0; j <= ih + 1; j++) {
      for (let i = 0; i <= iw + 1; i++) {
        const edgeX = i === 0 || i === iw + 1
        const edgeY = j === 0 || j === ih + 1
        const c = edgeX && edgeY ? (j === 0 ? '.' : "'") : edgeY ? '-' : edgeX ? '|' : ' '
        put(x + i, y + j, c, hi && c !== ' ')
      }
    }
  }
  const t = tick % CNN_LOOP
  const scanning = t < KERNEL_STEPS * 2
  const k = Math.min(KERNEL_STEPS - 1, Math.floor(t / 2))
  const kx = k % 3
  const ky = Math.floor(k / 3)

  box(0, 0, 9, 5)
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 5; x++) {
      put(1 + x * 2, 1 + y, ch(IMG[y][x]), scanning && x >= kx && x < kx + 3 && y >= ky && y < ky + 3)
    }
  }
  // first layer: three feature maps, the front one filling in as the kernel moves
  for (let d = 2; d >= 0; d--) box(13 + d * 2, 2 - d, 5, 3, t >= 18 && t < 24)
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 3; x++) {
      const idx = y * 3 + x
      if (!scanning || idx <= k) put(14 + x * 2, 3 + y, ch(CONV[y][x]), scanning && idx === k)
    }
  }
  // second layer: four smaller maps
  for (let d = 3; d >= 0; d--) box(27 + d * 2, 3 - d, 3, 2, t >= 22 && t < 28)
  if (t >= 22) {
    put(28, 4, '+')
    put(29, 4, '#')
    put(30, 4, '+')
    put(29, 5, '+')
  }
  for (const y of [0, 2, 4]) put(41, y, 'o', t >= 26 && t < 34)
  'tumour'.split('').forEach((c, i) => put(38 + i, 6, c, t >= 30))
  return { lines: g.map((r) => r.join('')), mask: m.map((r) => r.join('')) }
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
  cnn: { frame: cnn, ms: 150, still: CNN_LOOP - 6 },
  review: { frame: review, ms: 140, still: 34 },
  cloud: { frame: cloud, ms: 120, still: 6 },
}
