import { Fragment, type ReactNode } from 'react'
import { SectionLabel } from '../components/SectionLabel'
import { cv, type Experience, type Role } from '../content'

/** A heading with its dates on the right, so every date in the timeline lines up. */
function TitleRow({ period, children }: { period: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
      {children}
      <span className="font-mono text-[13px] text-muted">{period}</span>
    </div>
  )
}

function RoleBody({ role }: { role: Role }) {
  return (
    <>
      {role.description && (
        <p className="m-0 max-w-[620px] text-[15px] leading-relaxed text-muted">{role.description}</p>
      )}
      {role.link && (
        <a
          href={role.link.href}
          target="_blank"
          rel="noreferrer"
          className="self-start py-1 font-mono text-[13px] text-fg underline decoration-line underline-offset-4 hover:ca-text hover:decoration-dim"
        >
          {role.link.label} <span className="ca-text">↗</span>
        </a>
      )}
      {role.stack && role.stack.length > 0 && (
        <ul className="mt-1 mb-0 flex list-none flex-wrap gap-1.5 p-0 font-mono text-xs" aria-label="Tools used">
          {role.stack.map((s) => (
            <li key={s} className="rounded-md bg-surface-hi px-2 py-1 text-muted">
              {s}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export function CV() {
  const entries: Experience[] = [...cv.experience, ...cv.education]
  return (
    <section
      id="cv"
      aria-labelledby="cv-title"
      className="grid min-h-dvh snap-start snap-always grid-cols-1 gap-14 px-6 pt-28 pb-12 md:pr-30 md:pl-14 md:pt-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-20 xl:gap-28"
    >
      <div className="flex flex-col gap-6">
        <h2
          id="cv-title"
          className="ca-text m-0 font-display [--ca-scale:0.8] text-[clamp(44px,6vw,64px)] leading-none font-light tracking-[-0.02em]"
        >
          Experience
        </h2>
        <p className="m-0 text-[17px] leading-relaxed text-muted">{cv.summary}</p>
        {cv.file && (
          <a
            href={`${import.meta.env.BASE_URL}${cv.file}`}
            download
            className="flex h-11 items-center gap-2.5 self-start rounded-full border border-line px-[18px] font-mono text-[13px] text-fg transition-colors hover:border-dim"
          >
            download {cv.file} <span className="ca-text">↓</span>
          </a>
        )}

        <div className="mt-2 flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="border-b border-line px-5 py-3.5">
            <SectionLabel>skills</SectionLabel>
          </div>
          <dl className="m-0">
            {cv.skills.map((g) => (
              <div
                key={g.label}
                className="grid gap-2.5 border-b border-line sm:grid-cols-[84px_minmax(0,1fr)] sm:gap-4 px-5 py-4 last:border-b-0"
              >
                <dt className="font-mono text-xs text-muted sm:pt-1.5">{g.label}</dt>
                <dd className="m-0">
                  <ul className="m-0 flex list-none flex-wrap gap-2 p-0 font-mono text-[13px]">
                    {g.items.map((s) => (
                      <li key={s} className="rounded-md border border-line bg-bg px-2.5 py-1 whitespace-nowrap text-fg">
                        {s}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <ol className="m-0 flex list-none flex-col gap-8 p-0 lg:pt-9">
        {entries.map((entry, i) => (
          <li key={entry.org} className="relative grid grid-cols-[28px_minmax(0,1fr)] gap-x-4">
            {/* runs on through the gap to the next entry; the last one stops at its own bottom */}
            <span
              aria-hidden="true"
              className={`absolute top-5 left-[13.5px] w-px bg-line ${i < entries.length - 1 ? '-bottom-8' : 'bottom-0'}`}
            />
            <div aria-hidden="true" className="relative flex justify-center pt-[11px]">
              <span
                className={`block size-[9px] rounded-full border-[1.5px] ${i === 0 ? 'ca-box border-fg bg-fg' : 'border-dim bg-bg'}`}
              />
            </div>
            {entry.roles.length === 1 ? (
              // a single role (e.g. a degree) folds into the organization's row
              <div className="flex flex-col gap-1.5">
                <TitleRow period={entry.period}>
                  <h3 className="m-0 text-2xl font-medium tracking-[-0.02em]">{entry.roles[0].title}</h3>
                </TitleRow>
                <p className="m-0 font-mono text-[13px] text-muted">
                  {[entry.org, entry.place].filter(Boolean).join(' · ')}
                </p>
                <RoleBody role={entry.roles[0]} />
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-1">
                  <TitleRow period={entry.period}>
                    <h3 className="m-0 text-2xl font-medium tracking-[-0.02em]">{entry.org}</h3>
                  </TitleRow>
                  {entry.place && <p className="m-0 font-mono text-[13px] text-muted">{entry.place}</p>}
                </div>
                {entry.roles.map((role) => (
                  <Fragment key={role.title}>
                    <div aria-hidden="true" className="relative flex justify-center pt-[31px]">
                      <span className="block size-[5px] rounded-full bg-dim" />
                    </div>
                    <div className="flex flex-col gap-1.5 pt-5">
                      <TitleRow period={role.period}>
                        <h4 className="m-0 text-lg font-medium tracking-[-0.01em]">{role.title}</h4>
                      </TitleRow>
                      <RoleBody role={role} />
                    </div>
                  </Fragment>
                ))}
              </>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
