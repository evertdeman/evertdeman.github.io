import { useEffect, useRef } from 'react'
import { site } from '../content'
import { GLYPHS, scenes, type Cell, type Frame, type Out, type Scene, type SceneName } from '../lib/scenes'

type Props = {
  scene: SceneName
  speed?: number
  /** Click/tap clears a circle that the field then grows back into. */
  ripples?: boolean
  /** Caps the number of character cells; cells grow on huge screens to stay fast. */
  maxCells?: number
  className?: string
  /**
   * Chromatic aberration on the edges of the shapes. The drawing itself stays
   * monochrome: colour only comes from the split R/G/B channels.
   * - 'static': a steady medium amount.
   * - 'cycle': starts at medium, peaks a quarter of `site.chromaPeriod` later,
   *   fades to plain black and white and comes back; pointer movement speeds it
   *   up. Exposed to the parent element as --ca-amount, so the UI details
   *   around the canvas (ca-text, ca-box…) split in step.
   */
  chroma?: 'static' | 'cycle'
}

const BASE_CW = 10
const BASE_CH = 18
const BASE_FONT = 13
const FONT = '"JetBrains Mono Variable", ui-monospace, monospace'
const MAX_SHIFT = 11
/** Matches the --ca-amount default in index.css. */
const STATIC_AMOUNT = 0.5
/** Animation speed factor under prefers-reduced-motion. */
const REDUCED_SPEED = 0.15
const LEVEL_WEIGHT = [0.25, 0.45, 0.7, 1, 1]
const PULL_R2 = 2 * 210 * 210
const SWEEP_SPEED = 620
const SWEEP_BAND = 90
/** The ring fades out over this long; only then does the field grow back. */
const RING_LIFE = 1.6
const REFILL = 1.0
/** Transparent margin around each glyph in the atlas, so neighbours never bleed in. */
const PAD = 3

function toRgb(ctx: CanvasRenderingContext2D, color: string): [number, number, number] {
  ctx.fillStyle = '#000'
  ctx.fillStyle = color // the browser normalises any CSS colour to #rrggbb
  const h = String(ctx.fillStyle)
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) || 0) as [number, number, number]
}

/**
 * Atlas rows: the five brightness levels as drawn, then per level its three
 * channel colours (row 5 + level * 3 + channel). Channels are additive R, G, B
 * on dark and subtractive C, M, Y on light; stacked they give the grey back.
 */
function readPalette(ctx: CanvasRenderingContext2D) {
  const s = getComputedStyle(document.documentElement)
  const dark = document.documentElement.classList.contains('dark')
  const levels = [0, 1, 2, 3, 4].map((i) => s.getPropertyValue(`--ascii-${i}`).trim())
  const channels = levels.flatMap((c) => {
    const v = Math.round(toRgb(ctx, c).reduce((a, b) => a + b, 0) / 3)
    return dark
      ? [`rgb(${v},0,0)`, `rgb(0,${v},0)`, `rgb(0,0,${v})`]
      : [`rgb(${v},255,255)`, `rgb(255,${v},255)`, `rgb(255,255,${v})`]
  })
  return { bg: s.getPropertyValue('--bg').trim(), colours: [...levels, ...channels], dark }
}

/**
 * A full-bleed <canvas> of animated ASCII. The pointer pulls the field toward
 * it and a click sweeps a circle clear. Pauses when off screen or in a
 * background tab, slows right down for reduced motion, and follows the theme.
 */
export function AsciiCanvas({ scene, speed = 1, ripples = true, maxCells = 12000, className, chroma }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const speedRef = useRef(speed)
  useEffect(() => {
    speedRef.current = speed
  }, [speed])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const atlas = document.createElement('canvas')
    const actx = atlas.getContext('2d')
    if (!canvas || !ctx || !actx) return
    const sc: Scene = scenes[scene]
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let palette = readPalette(ctx)

    // Grid geometry
    let W = 0
    let H = 0
    let dpr = 1
    let cw = BASE_CW
    let ch = BASE_CH
    let fontPx = BASE_FONT
    let cols = 0
    let rows = 0
    let chars = new Uint8Array(0)
    let levels = new Uint8Array(0)
    let boost = new Float32Array(0)
    let dens = new Float32Array(0)

    // Every glyph pre-rendered once per colour: drawImage is far cheaper than fillText.
    let aw = 0
    let ah = 0
    const buildAtlas = () => {
      aw = cw + PAD * 2
      ah = ch + PAD * 2
      atlas.width = Math.ceil(aw * dpr * GLYPHS.length)
      atlas.height = Math.ceil(ah * dpr * palette.colours.length)
      actx.setTransform(dpr, 0, 0, dpr, 0, 0)
      actx.font = `500 ${fontPx}px ${FONT}`
      actx.textBaseline = 'top'
      palette.colours.forEach((colour, row) => {
        actx.fillStyle = colour
        GLYPHS.forEach((g, gi) => actx.fillText(g, gi * aw + PAD, row * ah + PAD + 2))
      })
    }
    const blit = (glyph: number, row: number, x: number, y: number) =>
      ctx.drawImage(atlas, glyph * aw * dpr, row * ah * dpr, aw * dpr, ah * dpr, x - PAD, y - PAD, aw, ah)

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      W = r.width
      H = r.height
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(W * dpr))
      canvas.height = Math.max(1, Math.round(H * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const scale = Math.max(1, Math.sqrt(((W / BASE_CW) * (H / BASE_CH)) / maxCells))
      cw = BASE_CW * scale
      ch = BASE_CH * scale
      fontPx = BASE_FONT * scale
      cols = Math.ceil(W / cw)
      rows = Math.ceil(H / ch)
      chars = new Uint8Array(cols * rows)
      levels = new Uint8Array(cols * rows)
      boost = new Float32Array(cols * rows)
      dens = new Float32Array(cols * rows)
      buildAtlas()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const themeObserver = new MutationObserver(() => {
      palette = readPalette(ctx)
      buildAtlas()
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    // The atlas may have been drawn with the fallback font; redraw once the real one is in.
    let disposed = false
    document.fonts.load(`500 ${BASE_FONT}px ${FONT}`).then(() => !disposed && buildAtlas())

    // Only animate while visible
    let visible = true
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
    io.observe(canvas)

    // Pointer, in viewport coordinates; mapped onto the canvas once per frame.
    const pointer = { x: -1e4, y: -1e4, in: false }
    let rect = canvas.getBoundingClientRect()
    let ease = 0
    let energy = 0
    const rips: { x: number; y: number; t: number }[] = []
    const within = (x: number, y: number) => x >= rect.left && y >= rect.top && x <= rect.right && y <= rect.bottom
    const onMove = (e: PointerEvent) => {
      if (chroma && visible && pointer.in && within(e.clientX, e.clientY)) {
        energy = Math.min(1, energy + Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y) * 0.0015)
      }
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.in = true
    }
    const onDown = (e: PointerEvent) => {
      onMove(e)
      if (!ripples || !visible) return
      rect = canvas.getBoundingClientRect()
      if (!within(e.clientX, e.clientY)) return
      rips.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, t: performance.now() / 1000 })
      if (rips.length > 6) rips.shift()
    }
    const onLeave = () => (pointer.in = false)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)

    const frame: Frame = { t: 0, W: 0, H: 0, cw: 0, ch: 0, cols: 0, rows: 0, mx: 0, my: 0, me: 0 }
    const cell: Cell = { i: 0, j: 0, x: 0, y: 0 }
    const out: Out = { ci: 0, lvl: 0 }
    const split: number[] = []
    let simT = 0
    let cycleT = 0
    let sinceWrite = Infinity
    let last = performance.now()
    const host = canvas.parentElement

    const draw = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const slow = motionQuery.matches ? REDUCED_SPEED : 1
      simT += dt * speedRef.current * slow
      rect = canvas.getBoundingClientRect()
      const mx = pointer.x - rect.left
      const my = pointer.y - rect.top
      ease += ((pointer.in && within(pointer.x, pointer.y) ? 1 : 0) - ease) * (1 - Math.pow(0.94, dt * 60))
      let amount = chroma === 'static' ? STATIC_AMOUNT : 0
      if (chroma === 'cycle') {
        cycleT += dt * slow * (1 + energy * 2)
        amount = 0.5 + 0.5 * Math.sin((2 * Math.PI * cycleT) / site.chromaPeriod)
        // ~10 Hz is plenty for CSS and spares a style recalc every frame
        sinceWrite += dt
        if (host && sinceWrite >= 0.1) {
          sinceWrite = 0
          host.style.setProperty('--ca-amount', amount.toFixed(3))
        }
      }
      energy *= Math.pow(0.97, dt * 60)
      const nowS = now / 1000
      while (rips.length && nowS - rips[0].t > RING_LIFE + REFILL + 0.1) rips.shift()

      Object.assign(frame, { t: simT, W, H, cw, ch, cols, rows, mx, my, me: ease })
      const prep = sc.prepare?.(frame)

      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i
          const x0 = i * cw + cw * 0.5
          const y0 = j * ch + ch * 0.5
          let x = x0
          let y = y0
          let erase = 0
          let front = 0

          // The cursor has no shape of its own: it pulls the field toward it.
          if (ease > 0.01) {
            const pdx = x0 - mx
            const pdy = y0 - my
            const pull = Math.exp(-(pdx * pdx + pdy * pdy) / PULL_R2) * ease * 0.6
            x += pdx * pull
            y += pdy * pull
          }
          // A click sends out a circle that sweeps everything ahead of it and
          // leaves the inside empty; the field then grows back.
          for (const r of rips) {
            const age = nowS - r.t
            const rdx = x0 - r.x
            const rdy = y0 - r.y
            const rd = Math.hypot(rdx, rdy) + 0.001
            const radius = age * SWEEP_SPEED
            if (rd < radius) {
              erase = Math.max(erase, age < RING_LIFE ? 1 : Math.max(0, 1 - (age - RING_LIFE) / REFILL))
            } else if (rd < radius + SWEEP_BAND) {
              const f = (1 - (rd - radius) / SWEEP_BAND) * Math.max(0, 1 - age / RING_LIFE)
              front = Math.max(front, f)
              x -= (rdx / rd) * SWEEP_BAND * f * 1.3
              y -= (rdy / rd) * SWEEP_BAND * f * 1.3
            }
          }

          cell.i = (x - cw * 0.5) / cw
          cell.j = (y - ch * 0.5) / ch
          cell.x = x
          cell.y = y
          out.ci = 0
          out.lvl = 0
          sc.cell(cell, frame, prep, out)

          if (erase > 0) out.ci = erase > 0.97 || (out.ci > 10 && erase > 0.5) ? 0 : Math.round(out.ci * (1 - erase))
          if (front > 0.05 && out.ci <= 10) {
            out.ci = Math.min(10, Math.max(out.ci, 1) + Math.round(front * 5))
            out.lvl = Math.max(out.lvl, front > 0.45 ? 4 : front > 0.2 ? 3 : 2)
          }
          chars[k] = out.ci
          levels[k] = out.lvl
          boost[k] = front * 0.9
        }
      }

      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = palette.bg
      ctx.fillRect(0, 0, W, H)

      const n = chars.length
      const shift = MAX_SHIFT * amount * (1 + energy * 1.5)
      const splitting = chroma && shift > 0.05
      if (splitting) {
        // edge strength = local change in glyph density
        for (let k = 0; k < n; k++) {
          const g = chars[k]
          dens[k] = g === 0 ? 0 : (g <= 10 ? g / 10 : 0.6) * LEVEL_WEIGHT[levels[k]]
        }
      }
      const cx = W * 0.5
      const cy = H * 0.46
      const diag = Math.hypot(cx, cy)
      const wobble = Math.sin(simT * 0.23) * 0.5
      split.length = 0

      for (let k = 0; k < n; k++) {
        const g = chars[k]
        if (g === 0) continue
        const i = k % cols
        const j = (k / cols) | 0
        const px = i * cw
        const py = j * ch
        let amt = 0
        if (splitting) {
          const e =
            Math.abs((i < cols - 1 ? dens[k + 1] : 0) - (i > 0 ? dens[k - 1] : 0)) +
            Math.abs((j < rows - 1 ? dens[k + cols] : 0) - (j > 0 ? dens[k - cols] : 0))
          const edge = Math.min(1, Math.max(0, (e - 0.02) / 0.22))
          const radial = Math.hypot(px - cx, py - cy) / diag
          amt =
            shift * (0.35 + edge * 0.65) * (0.45 + 0.55 * radial) + boost[k] * MAX_SHIFT * 0.35 * Math.max(amount, 0.3)
        }
        if (amt < 0.4) {
          blit(g, levels[k], px, py)
          continue
        }
        const ang = Math.atan2(py - cy, px - cx) + wobble
        split.push(k, Math.cos(ang) * amt, Math.sin(ang) * amt)
      }

      if (split.length) {
        // split glyphs: three offset channels that recombine to grey where they overlap
        ctx.globalCompositeOperation = palette.dark ? 'lighter' : 'multiply'
        for (let q = 0; q < split.length; q += 3) {
          const k = split[q]
          const g = chars[k]
          const row = 5 + levels[k] * 3
          const px = (k % cols) * cw
          const py = ((k / cols) | 0) * ch
          const sx = split[q + 1]
          const sy = split[q + 2]
          blit(g, row, px + sx, py + sy)
          blit(g, row + 1, px, py)
          blit(g, row + 2, px - sx, py - sy)
        }
        ctx.globalCompositeOperation = 'source-over'
      }
    }

    let raf = 0
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (visible && !document.hidden) draw(now)
      else last = now
    }
    raf = requestAnimationFrame(loop)

    return () => {
      disposed = true
      host?.style.removeProperty('--ca-amount')
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      themeObserver.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [scene, ripples, maxCells, chroma])

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />
}
