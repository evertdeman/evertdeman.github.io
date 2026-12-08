/**
 * ASCII scenes. Each scene decides, per character cell, which glyph to draw
 * and at which brightness level (0 faint … 4 brightest, in the text color).
 */

/** 0–10 are a density ramp; 11+ are line glyphs. */
export const GLYPHS = ' .·:-=+*#%@|/\\~^_o'.split('')
const G = { dot: 1, colon: 3, dash: 4, eq: 5, plus: 6, star: 7, pipe: 11, slash: 12, back: 13, caret: 15 }

export type Frame = {
  /** seconds, already scaled by speed */
  t: number
  W: number
  H: number
  cw: number
  ch: number
  cols: number
  rows: number
  /** pointer position in canvas px */
  mx: number
  my: number
  /** pointer presence, eased 0–1 */
  me: number
}

export type Cell = {
  /** grid column/row; fractional once the pointer or a click has displaced the cell */
  i: number
  j: number
  /** position in canvas px */
  x: number
  y: number
}

export type Out = { ci: number; lvl: number }

// Method syntax on purpose: it lets a Scene<P> stand in for a Scene<unknown>.
export type Scene<P = unknown> = {
  /** Called once per frame; the result is passed to every cell. */
  prepare?(f: Frame): P
  cell(c: Cell, f: Frame, prep: P, out: Out): void
}

/** Infers the scene's `prep` type from what `prepare` returns. */
const scene = <P = undefined>(s: Scene<P>) => s

const hash2 = (i: number, j: number) => {
  const h = Math.sin(Math.round(i) * 12.9898 + Math.round(j) * 78.233) * 43758.5453
  return h - Math.floor(h)
}

/** Drifting smoke. */
export const flow = scene({
  cell(c, f, _p, out) {
    const t = f.t
    const u = c.i * 0.055
    const v = c.j * 0.1
    const n =
      0.5 +
      0.5 *
        (0.5 * Math.sin(u * 1.3 + t * 0.7 + Math.sin(v * 0.9 - t * 0.4) * 1.6) +
          0.3 * Math.sin(v * 1.7 - t * 0.55 + Math.sin(u * 0.6 + t * 0.3) * 2.0) +
          0.2 * Math.sin((u + v) * 0.8 + t * 0.9))
    const val = Math.min(Math.pow(n, 1.7) * 0.85, 0.999)
    out.ci = (val * 11) | 0
    out.lvl = val > 0.66 ? 3 : val > 0.48 ? 2 : val > 0.3 ? 1 : 0
  },
})

/** Contour lines over a drifting height field; the pointer raises a hill. */
const topoH = (x: number, y: number, f: Frame) => {
  const u = x / 260
  const v = y / 260
  const t = f.t
  const h =
    0.5 * Math.sin(u * 1.1 + t * 0.15 + Math.sin(v * 0.9 - t * 0.1) * 1.4) +
    0.35 * Math.sin(v * 1.6 - t * 0.12 + Math.sin(u * 0.7 + t * 0.08) * 1.8) +
    0.25 * Math.sin((u - v) * 1.9 + t * 0.2)
  const dx = x - f.mx
  const dy = y - f.my
  return h + Math.exp(-(dx * dx + dy * dy) / 45000) * f.me * 1.3
}

export const topo = scene({
  cell(c, f, _p, out) {
    const { x, y, i, j } = c
    const h0 = topoH(x, y, f)
    const gx = (topoH(x + 4, y, f) - h0) / 4
    const gy = (topoH(x, y + 4, f) - h0) / 4
    const gm = Math.hypot(gx, gy) + 1e-6
    const s = h0 * 5
    const fr = s - Math.floor(s)
    const dist = Math.min(fr, 1 - fr) / (5 * gm)
    if (dist < 6.5) {
      let th = Math.atan2(gx, -gy)
      if (th < 0) th += Math.PI
      const P = Math.PI
      out.ci =
        th < P / 8 || th >= (7 * P) / 8 ? G.dash : th < (3 * P) / 8 ? G.back : th < (5 * P) / 8 ? G.pipe : G.slash
      out.lvl = Math.round(s) % 4 === 0 ? 3 : 1
    } else if ((Math.round(i) * 7 + Math.round(j) * 13) % 11 === 0) {
      out.ci = G.dot
      out.lvl = 0
    }
  },
})

/** A ringed planet; the pointer is the light source. */
export const orb = scene({
  prepare(f) {
    const cx = f.W * 0.64
    const cy = f.H * 0.42
    const R = Math.min(f.W, f.H) * 0.28
    const me = f.me
    const ml = Math.hypot(f.mx - cx, f.my - cy, 260) || 1
    let Lx = -0.55 * (1 - me) + ((f.mx - cx) / ml) * me
    let Ly = -0.6 * (1 - me) + ((f.my - cy) / ml) * me
    let Lz = 0.58 * (1 - me) + (260 / ml) * me
    const L = Math.hypot(Lx, Ly, Lz) || 1
    Lx /= L
    Ly /= L
    Lz /= L
    const rot = f.t * 0.22
    return {
      cx,
      cy,
      R,
      Lx,
      Ly,
      Lz,
      cR: Math.cos(rot),
      sR: Math.sin(rot),
      cT: Math.cos(0.38),
      sT: Math.sin(0.38),
      cA: Math.cos(-0.32),
      sA: Math.sin(-0.32),
    }
  },
  cell(c, f, p, out) {
    const { x, y, i, j } = c
    const ox = (x - p.cx) / p.R
    const oy = (y - p.cy) / p.R
    const r2 = ox * ox + oy * oy
    const rx = (x - p.cx) * p.cA + (y - p.cy) * p.sA
    const ry = -(x - p.cx) * p.sA + (y - p.cy) * p.cA
    const e = (rx * rx) / (p.R * p.R * 3.2) + (ry * ry) / (p.R * p.R * 0.1)
    const ringHit = Math.abs(e - 1) < 0.07
    const front = ry > 0
    if (r2 < 1 && !(ringHit && front)) {
      const nz = Math.sqrt(1 - r2)
      const diff = Math.max(0, ox * p.Lx + oy * p.Ly + nz * p.Lz)
      const py2 = oy * p.cT - nz * p.sT
      const pz2 = oy * p.sT + nz * p.cT
      const px3 = ox * p.cR + pz2 * p.sR
      const pz3 = -ox * p.sR + pz2 * p.cR
      const lat = Math.asin(Math.max(-1, Math.min(1, py2)))
      const lon = Math.atan2(px3, pz3)
      const land =
        0.5 +
        0.5 *
          (0.6 * Math.sin(lon * 3 + Math.sin(lat * 4) * 1.5) * Math.cos(lat * 2.5) + 0.4 * Math.sin(lon * 5 - lat * 3))
      const val = Math.min(0.999, diff * (0.3 + 0.7 * land) + 0.03)
      out.ci = 1 + Math.min(9, (val * 10) | 0)
      out.lvl = val > 0.72 ? 3 : val > 0.45 ? 2 : val > 0.18 ? 1 : 0
      const grid = Math.abs(Math.sin(lat * 6)) < 0.06 || Math.abs(Math.sin(lon * 6)) < 0.045
      if (grid && diff > 0.12) {
        out.ci = G.plus
        out.lvl = Math.max(out.lvl, 2)
      }
      return
    }
    if (ringHit) {
      out.ci = front ? G.eq : G.dash
      out.lvl = front ? 3 : 2
    } else if (Math.abs(e - 1) < 0.16) {
      out.ci = G.dot
      out.lvl = 1
    } else {
      const h = hash2(i, j)
      if (h > 0.982) {
        out.ci = Math.sin(f.t * 2 + h * 90) > 0.7 ? G.star : G.dot
        out.lvl = h > 0.995 ? 2 : 1
      }
    }
  },
})

/** A perspective grid running toward mountains and a striped sun. */
export const terrain = scene({
  prepare(f) {
    const hz = f.H * 0.44
    return { hz, sunX: f.W * 0.64, sunY: hz - f.H * 0.13, sunR: f.H * 0.13 }
  },
  cell(c, f, p, out) {
    const { x, y, i, j } = c
    const { W, H, cw, ch } = f
    if (y > p.hz) {
      const u = (y - p.hz) / (H - p.hz)
      const z = 1 / (u * 3 + 0.04)
      const unitX = W / (6 * z)
      const dzdy = 3 / Math.pow(u * 3 + 0.04, 2) / (H - p.hz)
      const wx = (x - W * 0.5) / unitX
      const wz = z + f.t * 1.2
      const fx = wx - Math.floor(wx)
      const fz = wz - Math.floor(wz)
      const thx = (cw * 0.55) / unitX
      const thz = ch * 0.5 * dzdy
      const lx = thx < 0.42 && Math.min(fx, 1 - fx) < thx
      const lz = thz < 0.42 && Math.min(fz, 1 - fz) < thz
      const fade = Math.min(1, u * 2.4)
      if (lx || lz) {
        out.ci = lx && lz ? G.plus : lz ? G.dash : x < W * 0.5 - 30 ? G.slash : x > W * 0.5 + 30 ? G.back : G.pipe
        out.lvl = fade > 0.6 ? 2 : fade > 0.2 ? 1 : 0
      }
      return
    }
    const mh =
      p.hz -
      (50 +
        95 * (0.5 + 0.5 * Math.sin(x * 0.004 + 1.3)) * (0.6 + 0.4 * Math.sin(x * 0.013)) +
        22 * Math.sin(x * 0.031 + 2))
    const sdx = x - p.sunX
    const sdy = y - p.sunY
    const sd = Math.hypot(sdx, sdy)
    if (y > mh) {
      if (y - mh < ch) {
        out.ci = G.caret
        out.lvl = 2
      } else {
        out.ci = (Math.round(i) + Math.round(j)) % 2 === 0 ? G.colon : G.dot
        out.lvl = 0
      }
    } else if (sd < p.sunR) {
      const band = sdy > 0 && Math.round(j) % 3 === 0
      if (!band) {
        out.ci = sd > p.sunR - 12 ? G.star : G.eq
        out.lvl = 4
      }
    } else {
      const h = hash2(i, j)
      if (h > 0.985) {
        out.ci = Math.sin(f.t * 2 + h * 90) > 0.7 ? G.star : G.dot
        out.lvl = 1
      }
    }
  },
})

/**
 * A rolling ASCII swell, densest at the bottom. The wave fills the bottom half of its canvas; the top half is headroom for
 * a crest that rises toward the pointer, higher the closer the pointer gets.
 */
const crest = { lift: 0, x: 0, t: 0 }
export const wave = scene({
  prepare(f) {
    const rest = (f.rows - f.rows * 0.5 * 0.55) * f.ch
    const gap = rest - f.my
    const target = f.me * (24 + Math.max(0, gap) * 0.85 * Math.exp(-((gap / 380) ** 2)))
    const k = 1 - Math.exp(-Math.min(0.1, Math.max(0, f.t - crest.t)) * 5)
    crest.t = f.t
    crest.lift += (target - crest.lift) * k
    crest.x += (f.mx - crest.x) * (f.me > 0.5 ? k * 2 : 1)
    return { lift: crest.lift / f.ch, x: crest.x, s2: 2 * (60 + crest.lift * 0.4) ** 2 }
  },
  cell(c, f, p, out) {
    const { i, j } = c
    const { t, rows } = f
    const span = rows * 0.5
    const swell = Math.sin(i * 0.045 - t * 0.6) * 2.2 + Math.sin(i * 0.11 + t * 0.9) * 0.9
    const dx = c.x - p.x
    const line = rows - span * 0.55 + swell - p.lift * Math.exp(-(dx * dx) / p.s2)
    const h = (j - line) / span
    const fade = Math.pow(Math.min(1, Math.max(0, h + 0.45)), 1.4)
    const n = 0.5 + 0.5 * Math.sin(i * 0.09 + j * 0.4 - t * 0.8 + Math.sin(i * 0.03 + t * 0.4) * 2)
    const val = Math.max(0, Math.min(0.999, (h * 2.2 + 0.25) * fade + n * 0.25 * fade))
    out.ci = (val * 10) | 0
    out.lvl = val > 0.6 ? 2 : val > 0.35 ? 1 : 0
  },
})

export const scenes = { flow, topo, orb, terrain, wave }
export type SceneName = keyof typeof scenes
