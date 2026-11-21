import { useState } from 'react'
import { AnonThumb } from '../components/AnonThumb'
import { AsciiThumb } from '../components/AsciiThumb'
import { contact, projects, type Project } from '../content'

type CardProps = {
  project: Project
  index: number
  on: boolean
  setHovered: (i: number | null) => void
  /** Span the full row, so an odd last card doesn't leave a gap beside it. */
  wide?: boolean
}

const hoverHandlers = (index: number, setHovered: CardProps['setHovered']) => ({
  onMouseEnter: () => setHovered(index),
  onMouseLeave: () => setHovered(null),
  onFocus: () => setHovered(index),
  onBlur: () => setHovered(null),
})

const cardClass = (on: boolean) =>
  `rounded-[14px] border transition-colors duration-300 ${on ? 'ca-boost border-dim bg-surface-hi' : 'border-line bg-surface'}`

/** Picture left, text right on wide screens; shared so wide cards line up with the featured one. */
const SPLIT = 'lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-x-10'

/** The first project: full width, with a large pattern beside the text. */
function FeaturedCard({ project, index, on, setHovered }: CardProps) {
  return (
    <li {...hoverHandlers(index, setHovered)} className={`${cardClass(on)} ${SPLIT} grid gap-6 p-5 md:col-span-2`}>
      {project.image ? (
        // capped by viewport height so both projects fit on one screen
        <div className="w-fit self-center justify-self-center overflow-hidden rounded-lg border border-line bg-bg">
          <img
            src={`${import.meta.env.BASE_URL}${project.image.src}`}
            alt={project.image.alt}
            width={1600}
            height={1000}
            loading="lazy"
            className={`block h-auto max-h-[max(220px,calc(100dvh-540px))] w-auto max-w-full transition-transform duration-500 ${on ? 'scale-[1.02]' : ''}`}
          />
        </div>
      ) : (
        // the ring pattern reads a little like a scan slice
        <AsciiThumb index={1} active={on} rows={15} cols={120} />
      )}
      <div className="flex flex-col justify-center gap-3">
        <span className="ca-text font-mono text-xs text-fg [--ca-scale:0.6]">featured</span>
        <h3 className="m-0 text-[clamp(32px,4vw,44px)] leading-none font-medium tracking-[-0.025em]">{project.name}</h3>
        <p className="m-0 max-w-[480px] text-base leading-relaxed text-muted md:text-[17px]">{project.description}</p>
        <p className="m-0 font-mono text-xs text-muted">{project.tags.join(' · ')}</p>
        <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-[13px] whitespace-nowrap">
          {project.live && (
            <a
              href={project.live}
              target="_blank"
              rel="noreferrer"
              className="flex h-11 items-center rounded-full bg-fg px-5 text-bg transition-opacity hover:opacity-85"
            >
              open {project.name.toLowerCase()} ↗
            </a>
          )}
          {project.code && (
            <a
              href={project.code}
              target="_blank"
              rel="noreferrer"
              className="flex h-11 items-center rounded-full border border-line bg-bg px-5 text-fg transition-colors hover:border-dim"
            >
              code ↗
            </a>
          )}
        </div>
      </div>
    </li>
  )
}

function Card({ project, index, on, setHovered, wide }: CardProps) {
  return (
    <li
      {...hoverHandlers(index, setHovered)}
      className={`${cardClass(on)} flex flex-col gap-3.5 p-5 ${wide ? `${SPLIT} md:col-span-2 lg:items-center` : ''}`}
    >
      {/* offset by one so the first cards don't repeat the featured card's fallback pattern */}
      {project.animation === 'anonymize' ? (
        <AnonThumb active={on} />
      ) : (
        <AsciiThumb index={index + 1} active={on} cols={wide ? 160 : 120} />
      )}
      <div className="flex grow flex-col gap-3">
        <h3 className="m-0 text-[22px] font-medium tracking-[-0.02em]">{project.name}</h3>
        <p className="m-0 text-sm leading-relaxed text-muted">{project.description}</p>
        <div className="mt-auto flex items-center justify-between gap-3">
          <span className="font-mono text-xs text-muted">{project.tags.join(' · ')}</span>
          <div className="flex shrink-0 gap-1 font-mono text-[13px] whitespace-nowrap">
            {project.code && (
              <a
                href={project.code}
                target="_blank"
                rel="noreferrer"
                className="px-2 py-2.5 text-fg hover:ca-text hover:ca-boost"
              >
                code ↗
              </a>
            )}
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noreferrer"
                className="px-2 py-2.5 text-fg hover:ca-text hover:ca-boost"
              >
                live ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </li>
  )
}

export function Projects() {
  const [hovered, setHovered] = useState<number | null>(null)
  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="flex min-h-dvh snap-start snap-always flex-col gap-8 px-6 pt-28 pb-10 md:pr-30 md:pl-14 md:pt-32"
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2
          id="projects-title"
          className="ca-text m-0 font-display [--ca-scale:0.8] text-[clamp(44px,6vw,64px)] leading-none font-light tracking-[-0.02em]"
        >
          Projects
        </h2>
        <a
          href={contact.github}
          target="_blank"
          rel="noreferrer"
          className="flex h-11 items-center gap-2.5 rounded-full border border-line px-[18px] font-mono text-[13px] text-fg transition-colors hover:border-dim"
        >
          all repos on github <span className="ca-text">↗</span>
        </a>
      </div>

      <ul className="m-0 grid list-none grid-cols-1 gap-5 p-0 md:grid-cols-2">
        {projects.map((p, i) => {
          const Component = i === 0 ? FeaturedCard : Card
          // the cards after the featured one pair up; a leftover last card takes the whole row
          const wide = i === projects.length - 1 && (projects.length - 1) % 2 === 1
          return <Component key={i} project={p} index={i} on={hovered === i} setHovered={setHovered} wide={wide} />
        })}
      </ul>
    </section>
  )
}
