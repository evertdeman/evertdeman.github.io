import { useState } from 'react'
import { AsciiThumb } from '../components/AsciiThumb'
import { contact, projects } from '../content'

export function Projects() {
  const [hovered, setHovered] = useState<number | null>(null)
  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="flex min-h-dvh snap-start snap-always flex-col gap-11 px-6 pt-28 pb-12 md:pr-30 md:pl-14 md:pt-32"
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

      <ul className="m-0 grid list-none grid-cols-1 gap-5 p-0 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((p, i) => {
          const on = hovered === i
          return (
            <li
              key={i}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(i)}
              onBlur={() => setHovered(null)}
              className={`flex flex-col gap-3.5 rounded-[14px] border p-5 transition-colors duration-300 ${on ? 'ca-boost border-dim bg-surface-hi' : 'border-line bg-surface'}`}
            >
              <AsciiThumb index={i} active={on} />
              <div className="flex items-baseline gap-3">
                <span className="ca-text font-mono text-xs text-fg [--ca-scale:0.6]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="m-0 text-[22px] font-medium tracking-[-0.02em]">{p.name}</h3>
              </div>
              <p className="m-0 text-sm leading-relaxed text-muted">{p.description}</p>
              <div className="mt-auto flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-muted">{p.tags.join(' · ')}</span>
                <div className="flex gap-1 font-mono text-[13px]">
                  {p.code && (
                    <a
                      href={p.code}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2 py-3 text-fg hover:ca-text hover:ca-boost"
                    >
                      code ↗
                    </a>
                  )}
                  {p.live && (
                    <a
                      href={p.live}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2 py-3 text-fg hover:ca-text hover:ca-boost"
                    >
                      live ↗
                    </a>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
