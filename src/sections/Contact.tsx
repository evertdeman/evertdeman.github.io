import { useEffect, useState } from 'react'
import { AsciiCanvas } from '../components/AsciiCanvas'
import { contact, site } from '../content'

export function Contact() {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 1600)
    return () => window.clearTimeout(id)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopied(true)
    } catch {
      /* clipboard blocked: the mailto link still works */
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative flex min-h-dvh snap-start snap-always flex-col overflow-hidden px-6 pt-28 pb-[300px] md:pr-30 md:pl-14 md:pt-40"
    >
      <AsciiCanvas
        scene="wave"
        speed={site.asciiSpeed}
        ripples={false}
        maxCells={4000}
        chroma="static"
        className="absolute bottom-0 left-0 block h-[280px] w-full"
      />

      <div className="relative flex flex-col gap-7">
        <h2
          id="contact-title"
          className="ca-text m-0 font-display [--ca-scale:0.7] text-[clamp(56px,9vw,120px)] leading-[0.92] font-light tracking-[-0.025em]"
        >
          Let's build
          <br />
          something <span className="ca-smear [--ca-scale:1.6]">good.</span>
        </h2>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <a
            href={`mailto:${contact.email}`}
            className="text-[clamp(22px,3vw,34px)] tracking-[-0.02em] text-fg underline decoration-fg decoration-2 underline-offset-8 hover:ca-text hover:ca-boost"
          >
            {contact.email}
          </a>
          <button
            type="button"
            onClick={copy}
            className={`h-11 cursor-pointer rounded-full border border-line bg-bg px-4 font-mono text-[13px] transition-colors hover:border-dim ${copied ? 'ca-text ca-boost text-fg' : 'text-fg'}`}
          >
            <span aria-live="polite">{copied ? 'copied' : 'copy'}</span>
          </button>
        </div>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0 font-mono text-[13px]">
          {contact.links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className="flex h-11 items-center gap-2 rounded-full border border-line bg-bg px-4 text-fg transition-colors hover:border-dim"
              >
                {l.label} <span className="ca-text">↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <footer className="absolute inset-x-6 bottom-8 flex justify-between gap-6 font-mono text-xs text-muted md:right-30 md:left-14">
        <span className="-ml-2 bg-bg px-2 py-1">
          © {new Date().getFullYear()} {site.name}
        </span>
        <span className="hidden bg-bg px-2 py-1 sm:inline">hand-built · hosted on github pages</span>
      </footer>
    </section>
  )
}
