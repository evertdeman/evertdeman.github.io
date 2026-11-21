import { AsciiCanvas } from '../components/AsciiCanvas'
import { site } from '../content'

const HINTS = {
  flow: 'move to pull · click to clear',
  topo: 'move to raise the ground · click to clear',
  orb: 'move to steer the light · click to clear',
  terrain: 'move to pull the grid · click to clear',
  wave: 'move to pull the swell · click to clear',
} as const

export function Hero() {
  return (
    <section
      id="welcome"
      aria-labelledby="hero-title"
      className="relative h-dvh min-h-[560px] snap-start snap-always overflow-hidden cursor-crosshair"
    >
      <AsciiCanvas
        scene={site.heroScene}
        speed={site.asciiSpeed}
        chroma="cycle"
        className="absolute inset-0 block h-full w-full"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-linear-to-b from-bg from-10% to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-linear-to-t from-bg from-35% to-transparent"
      />

      <div className="absolute inset-x-6 bottom-10 flex flex-col justify-between gap-8 md:inset-x-14 md:bottom-12 md:flex-row md:items-end">
        <div className="flex flex-col gap-5">
          <h1
            id="hero-title"
            className="ca-text m-0 font-display [--ca-scale:0.8] text-[clamp(56px,9vw,112px)] leading-[0.92] font-light tracking-[-0.025em]"
          >
            {site.greeting}
          </h1>
          <p className="m-0 max-w-[620px] text-[17px] leading-relaxed text-muted md:text-[19px]">{site.intro}</p>
        </div>
        <div className="flex flex-col items-start gap-2.5 font-mono text-xs text-muted md:items-end">
          <span className="hidden md:inline">{HINTS[site.heroScene]}</span>
          <a
            href="#cv"
            className="flex h-11 items-center gap-2.5 rounded-full border border-line bg-bg px-[18px] text-[13px] text-fg transition-colors hover:border-dim"
          >
            scroll <span className="ca-text">↓</span>
          </a>
        </div>
      </div>
    </section>
  )
}
