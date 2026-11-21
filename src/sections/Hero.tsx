import { AsciiCanvas } from '../components/AsciiCanvas'
import { site } from '../content'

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
          {site.availability && (
            <p className="m-0 inline-flex items-center gap-2.5 self-start rounded-full border border-line bg-bg px-3.5 py-2 font-mono text-[13px] text-fg">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgb(16_185_129/0.18)]"
              />
              {site.availability}
            </p>
          )}
          <h1
            id="hero-title"
            className="ca-text m-0 font-display [--ca-scale:0.8] text-[clamp(56px,9vw,112px)] leading-[0.92] font-light tracking-[-0.025em]"
          >
            {site.greeting}
          </h1>
          <p className="m-0 max-w-[620px] text-[17px] leading-relaxed text-muted md:text-[19px]">{site.intro}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <a
              href="#contact"
              className="flex h-12 items-center gap-2.5 rounded-full bg-fg px-6 text-[15px] font-medium text-bg transition-opacity hover:opacity-85"
            >
              Say hi <span aria-hidden="true">→</span>
            </a>
            <a
              href="#projects"
              className="flex h-12 items-center rounded-full border border-line bg-bg px-6 text-[15px] text-fg transition-colors hover:border-dim"
            >
              See my work
            </a>
          </div>
        </div>
        {/* phones scroll naturally, so only shown from tablet width up */}
        <a
          href="#cv"
          className="hidden h-11 shrink-0 items-center gap-2.5 rounded-full border border-line bg-bg px-[18px] font-mono text-[13px] text-fg transition-colors hover:border-dim md:flex"
        >
          scroll <span className="ca-text">↓</span>
        </a>
      </div>
    </section>
  )
}
