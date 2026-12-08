import type { CSSProperties } from 'react'
import { AsciiIcon } from '../components/AsciiIcon'
import { cv, type Step } from '../content'

const pill =
  'flex h-11 items-center gap-2.5 rounded-full border border-line px-[18px] font-mono text-[13px] text-fg transition-colors hover:border-dim'

function StepItem({ step, current }: { step: Step; current: boolean }) {
  return (
    <li className="flex flex-col gap-3">
      <AsciiIcon name={step.icon} current={current} />
      <p className={`m-0 font-mono text-[13px] ${current ? 'text-fg' : 'text-muted'}`}>{step.meta}</p>
      <h3 className="m-0 text-2xl leading-tight font-medium tracking-[-0.02em]">{step.title}</h3>
      <p className="m-0 text-[15px] leading-relaxed text-muted">{step.description}</p>
      {step.link && (
        <a
          href={step.link.href}
          target="_blank"
          rel="noreferrer"
          className="self-start py-1 font-mono text-[13px] text-fg underline decoration-line underline-offset-4 hover:ca-text hover:decoration-dim"
        >
          {step.link.label} <span className="ca-text">↗</span>
        </a>
      )}
      {step.stack && step.stack.length > 0 && (
        <ul className="mt-1 mb-0 flex list-none flex-wrap gap-1.5 p-0 font-mono text-xs" aria-label="Tools used">
          {step.stack.map((s) => (
            <li key={s} className="rounded-md bg-surface-hi px-2 py-1 text-muted">
              {s}
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}

export function CV() {
  const lastStage = cv.stages.length - 1
  return (
    <section
      id="cv"
      aria-labelledby="cv-title"
      className="flex min-h-dvh snap-start snap-always flex-col gap-12 px-6 pt-28 pb-12 md:pr-30 md:pl-14 md:pt-32"
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex max-w-[640px] flex-col gap-4">
          <h2
            id="cv-title"
            className="ca-text m-0 font-display [--ca-scale:0.8] text-[clamp(44px,6vw,64px)] leading-none font-light tracking-[-0.02em]"
          >
            {cv.title}
          </h2>
          <p className="m-0 text-[17px] leading-relaxed text-muted">{cv.intro}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {cv.file && (
            <a href={`${import.meta.env.BASE_URL}${cv.file}`} download className={pill}>
              download {cv.file} <span className="ca-text">↓</span>
            </a>
          )}
          <a href={cv.fullCv.href} target="_blank" rel="noreferrer" className={pill}>
            {cv.fullCv.label} <span className="ca-text">↗</span>
          </a>
        </div>
      </div>

      {/* takes the leftover height on tall screens and centres the steps in it */}
      <div className="flex flex-1 flex-wrap content-center gap-10">
        {cv.stages.map((stage, s) => (
          <div
            key={stage.label}
            // each stage is as wide as its number of steps, so all columns come out about equal
            style={{ flex: `${stage.steps.length} 1 ${stage.steps.length * 250}px` } as CSSProperties}
            className="flex min-w-0 flex-col gap-5"
          >
            <p className="m-0 border-b border-line pb-3 font-mono text-[13px] text-muted">
              {[stage.label, stage.period].filter(Boolean).join(' · ')}
            </p>
            <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-7 p-0">
              {stage.steps.map((step, i) => (
                <StepItem key={step.title} step={step} current={s === lastStage && i === stage.steps.length - 1} />
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  )
}
