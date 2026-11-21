import { SECTIONS, type SectionId } from '../lib/sections'

export function SectionDots({ active }: { active: SectionId }) {
  return (
    <nav aria-label="Section progress" className="fixed top-1/2 right-4 z-20 hidden -translate-y-1/2 flex-col md:flex">
      {SECTIONS.map((s) => {
        const on = active === s.id
        return (
          <a
            key={s.id}
            href={`#${s.id}`}
            aria-label={`Go to ${s.label}`}
            aria-current={on ? 'location' : undefined}
            className="group grid size-11 place-items-center"
          >
            <span
              className={`block w-[3px] rounded-full transition-all duration-300 ${on ? 'h-[22px] bg-fg ca-box' : 'h-1.5 bg-dim group-hover:bg-muted'}`}
            />
          </a>
        )
      })}
    </nav>
  )
}
