import { site } from '../content'
import { SECTIONS, type SectionId } from '../lib/sections'
import { ThemeToggle } from './ThemeToggle'

export function Header({ active }: { active: SectionId }) {
  return (
    <header
      className={`pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-6 px-6 pt-5 pb-3 transition-colors duration-300 md:px-14 md:pt-8 md:pb-4 ${active === 'welcome' ? '' : 'bg-bg/85 backdrop-blur-md'}`}
    >
      <a href="#welcome" className="pointer-events-auto py-3 font-mono text-sm font-medium tracking-wide text-fg">
        {site.handle}
        <span className="ca-text">/</span>portfolio
      </a>
      <nav aria-label="Sections" className="pointer-events-auto flex items-center gap-1 font-mono text-[13px]">
        <ul className="hidden items-center gap-1 sm:flex">
          {SECTIONS.slice(1).map((s) => {
            const on = active === s.id
            return (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  aria-current={on ? 'location' : undefined}
                  className={`relative block px-3.5 py-3 transition-colors ${on ? 'text-fg' : 'text-muted hover:text-fg'}`}
                >
                  <span className="text-dim">{s.n}</span> {s.label}
                  {on && <span aria-hidden="true" className="ca-line absolute inset-x-3.5 bottom-0 h-px bg-fg" />}
                </a>
              </li>
            )
          })}
        </ul>
        <div className="ml-3">
          <ThemeToggle />
        </div>
      </nav>
    </header>
  )
}
