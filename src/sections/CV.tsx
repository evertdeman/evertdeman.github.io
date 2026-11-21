import { SectionLabel } from '../components/SectionLabel'
import { cv } from '../content'

export function CV() {
  const entries = [...cv.experience, ...cv.education]
  return (
    <section
      id="cv"
      aria-labelledby="cv-title"
      className="grid min-h-dvh snap-start snap-always grid-cols-1 gap-14 px-6 pt-28 pb-12 md:pr-30 md:pl-14 md:pt-32 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-28"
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

        <div className="mt-6 flex flex-col gap-3.5 lg:mt-auto">
          <SectionLabel>stack</SectionLabel>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0 font-mono text-[13px]">
            {cv.stack.map((s) => (
              <li key={s} className="rounded-md border border-line px-3 py-2">
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <ol className="m-0 flex list-none flex-col p-0 lg:pt-9">
        {entries.map((job, i) => (
          <li key={i} className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-5 sm:grid-cols-[150px_28px_minmax(0,1fr)]">
            <p className="col-span-2 m-0 pb-2 font-mono text-[13px] text-muted sm:col-span-1 sm:pt-1 sm:pb-0">
              {job.period}
            </p>
            <div aria-hidden="true" className="flex flex-col items-center">
              <span
                className={`mt-[7px] block size-[9px] rounded-full border-[1.5px] ${i === 0 ? 'ca-box border-fg bg-fg' : 'border-dim'}`}
              />
              <span className="mt-1.5 block w-px grow bg-line" />
            </div>
            <div className="flex flex-col gap-1.5 pb-9">
              <h3 className="m-0 text-2xl font-medium tracking-[-0.02em]">{job.role}</h3>
              <p className="m-0 font-mono text-[13px] text-muted">{job.org}</p>
              <p className="mt-1.5 mb-0 max-w-[620px] text-[15px] leading-relaxed text-muted">{job.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
