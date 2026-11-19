import { AsciiCanvas } from '../components/AsciiCanvas'
import { site } from '../content'

const HINTS = {
  flow: 'move to stir · click to ripple',
  topo: 'move to raise the ground · click to ripple',
  orb: 'move to steer the light · click to ripple',
  terrain: 'move to bend the grid · click to ripple',
  wave: 'move to lift the swell',
} as const

export function Hero() {
  return (
    <section id="welcome" aria-labelledby="hero-title" className="relative h-dvh min-h-[560px] snap-start overflow-hidden cursor-crosshair">
      <AsciiCanvas scene={site.heroScene} speed={site.asciiSpeed} className="absolute inset-0 block h-full w-full" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-linear-to-b from-bg from-10% to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-linear-to-t from-bg from-35% to-transparent" />

      <div className="absolute inset-x-6 bottom-10 flex flex-col justify-between gap-8 md:inset-x-14 md:bottom-12 md:flex-row md:items-end">
        <div className="flex max-w-[620px] flex-col gap-4">
          <p className="m-0 font-mono text-xs tracking-wider text-muted">00 / hello</p>
          <h1 id="hero-title" className="m-0 font-display text-[clamp(40px,6vw,56px)] leading-none font-medium tracking-[-0.035em]">
            {site.greeting}
          </h1>
          <p className="m-0 text-[17px] leading-relaxed text-muted md:text-[19px]">{site.intro}</p>
        </div>
        <div className="flex flex-col items-start gap-2.5 font-mono text-xs text-muted md:items-end">
          <span className="hidden md:inline">{HINTS[site.heroScene]}</span>
          <a
            href="#cv"
            className="flex h-11 items-center gap-2.5 rounded-full border border-line bg-bg px-[18px] text-[13px] text-fg transition-colors hover:border-dim"
          >
            scroll <span className="text-accent">↓</span>
          </a>
        </div>
      </div>
    </section>
  )
}
