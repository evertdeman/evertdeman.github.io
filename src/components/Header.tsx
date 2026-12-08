import { SECTIONS, type SectionId } from '../lib/sections'
import { About } from './About'
import { ThemeToggle } from './ThemeToggle'

export function Header({ active }: { active: SectionId }) {
  return (
    <header
      className={`pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-6 px-6 pt-5 pb-3 transition-colors duration-300 md:px-14 md:pt-8 md:pb-4 ${active === 'welcome' ? '' : 'bg-bg/85 backdrop-blur-md'}`}
    >
      <div className="relative">
        <About visible={active === 'welcome'} />
        {/* phones have no section links, so offer a way back up instead */}
        <a
          href="#welcome"
          aria-label="Back to top"
          aria-hidden={active === 'welcome'}
          tabIndex={active === 'welcome' ? -1 : undefined}
          className={`absolute inset-0 flex items-center justify-center rounded-full border border-line bg-bg text-fg transition-[opacity,border-color] duration-300 hover:border-dim sm:hidden ${active === 'welcome' ? 'pointer-events-none opacity-0' : 'pointer-events-auto opacity-100'}`}
        >
          <span aria-hidden="true" className="ca-text font-mono text-base">
            ↑
          </span>
        </a>
      </div>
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
                  {s.label}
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
