import { useEffect, useRef } from 'react'
import { GLYPHS, scenes, type Cell, type Frame, type Out, type SceneName } from '../lib/scenes'

type Props = {
  scene: SceneName
  speed?: number
  /** Click/tap sends out a ripple. */
  ripples?: boolean
  /** Caps the number of character cells; cells grow on huge screens to stay fast. */
  maxCells?: number
  className?: string
}

const BASE_CW = 10
const BASE_CH = 18
const POINTER_RADIUS = 150

function readPalette() {
  const s = getComputedStyle(document.documentElement)
  return {
    bg: s.getPropertyValue('--bg').trim(),
    levels: [0, 1, 2, 3, 4].map((i) => s.getPropertyValue(`--ascii-${i}`).trim()),
  }
}

/**
 * A full-bleed <canvas> of animated ASCII. Pointer-reactive, pauses when off
 * screen or in a background tab, slows right down for reduced motion, and
 * follows the light/dark theme.
 */
export function AsciiCanvas({ scene, speed = 1, ripples = true, maxCells = 12000, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const speedRef = useRef(speed)
  speedRef.current = speed

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const sc = scenes[scene]

    let palette = readPalette()
    const themeObserver = new MutationObserver(() => (palette = readPalette()))
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    // Grid geometry
    let W = 0, H = 0, cw = BASE_CW, ch = BASE_CH, cols = 0, rows = 0, fontPx = 13
    let chars = new Uint8Array(0)
    let levels = new Uint8Array(0)
    const resize = () => {
      const r = canvas.getBoundingClientRect()
      W = r.width
      H = r.height
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(W * dpr))
      canvas.height = Math.max(1, Math.round(H * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const scale = Math.max(1, Math.sqrt((W / BASE_CW) * (H / BASE_CH) / maxCells))
      cw = BASE_CW * scale
      ch = BASE_CH * scale
      fontPx = 13 * scale
      cols = Math.ceil(W / cw)
      rows = Math.ceil(H / ch)
      chars = new Uint8Array(cols * rows)
      levels = new Uint8Array(cols * rows)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    // Pointer + ripples
    const mouse = { x: -9999, y: -9999, active: false, ease: 0 }
    const rips: { x: number; y: number; t: number }[] = []
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      mouse.x = e.clientX - r.left
      mouse.y = e.clientY - r.top
      mouse.active = mouse.x >= 0 && mouse.y >= 0 && mouse.x <= r.width && mouse.y <= r.height
    }
    const onDown = (e: PointerEvent) => {
      onMove(e)
      if (!ripples || !mouse.active) return
      rips.push({ x: mouse.x, y: mouse.y, t: performance.now() / 1000 })
      if (rips.length > 6) rips.shift()
    }
    const onLeave = () => (mouse.active = false)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)

    // Only animate while visible
    let visible = true
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
    io.observe(canvas)

    const frame: Frame = { t: 0, W: 0, H: 0, cw: 0, ch: 0, cols: 0, rows: 0, mx: 0, my: 0, me: 0 }
    const cell: Cell = { i: 0, j: 0, x: 0, y: 0, dx: 0, dy: 0, d: 0, m: 0 }
    const out: Out = { ci: 0, lvl: 0 }
    const R2 = 2 * POINTER_RADIUS * POINTER_RADIUS
    let simT = 0
    let last = performance.now()

    const draw = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      simT += dt * speedRef.current * (motionQuery.matches ? 0.15 : 1)
      mouse.ease += ((mouse.active ? 1 : 0) - mouse.ease) * 0.06
      const nowS = now / 1000
      while (rips.length && nowS - rips[0].t > 2) rips.shift()

      Object.assign(frame, { t: simT, W, H, cw, ch, cols, rows, mx: mouse.x, my: mouse.y, me: mouse.ease })
      const prep = sc.prepare?.(frame)
      const me = mouse.ease

      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i
          const x = i * cw + cw * 0.5
          const y = j * ch + ch * 0.5
          const dx = x - mouse.x
          const dy = y - mouse.y
          const d2 = dx * dx + dy * dy
          cell.i = i
          cell.j = j
          cell.x = x
          cell.y = y
          cell.dx = dx
          cell.dy = dy
          cell.d = Math.sqrt(d2) + 0.001
          cell.m = me > 0.01 ? Math.exp(-d2 / R2) * me : 0
          out.ci = 0
          out.lvl = 0
          sc.cell(cell, frame, prep, out)

          if (rips.length) {
            let rp = 0
            for (const r of rips) {
              const age = nowS - r.t
              const dd = Math.hypot(x - r.x, y - r.y) - age * 520
              rp += Math.exp((-dd * dd) / 1800) * Math.max(0, 1 - age / 1.8)
            }
            if (rp > 0.3) {
              if (!out.ci) out.ci = 3
              out.lvl = 4
            }
          }
          chars[k] = out.ci
          levels[k] = out.lvl
        }
      }

      ctx.fillStyle = palette.bg
      ctx.fillRect(0, 0, W, H)
      ctx.font = `500 ${fontPx}px "JetBrains Mono Variable", ui-monospace, monospace`
      ctx.textBaseline = 'top'
      for (let L = 0; L < 5; L++) {
        ctx.fillStyle = palette.levels[L]
        for (let k = 0; k < chars.length; k++) {
          if (levels[k] !== L || chars[k] === 0) continue
          ctx.fillText(GLYPHS[chars[k]], (k % cols) * cw, ((k / cols) | 0) * ch + 2)
        }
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
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      themeObserver.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [scene, ripples, maxCells])

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />
}
