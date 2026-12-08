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
    const [name, domain, ending] = contact.emailParts.map((p) => [...p].reverse().join(''))
    const email = `${name}@${domain}.${ending}`
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
    } catch {
      // clipboard blocked: open the mail app instead
      window.location.href = `mailto:${email}`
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
        chroma
        className="absolute bottom-0 left-0 block h-[280px] w-full"
      />

      <div className="relative flex flex-col gap-7">
        <h2
          id="contact-title"
          className="ca-text m-0 font-display [--ca-scale:0.7] text-[clamp(56px,9vw,120px)] leading-[0.92] font-light tracking-[-0.025em]"
        >
          {contact.heading.text} <span className="ca-smear [--ca-scale:1.6]">{contact.heading.lastWord}</span>
        </h2>
        <div className="mt-5 flex flex-wrap items-center gap-2 font-mono text-[13px]">
          <button
            type="button"
            onClick={copy}
            className={`flex h-11 min-w-[164px] cursor-pointer items-center justify-center gap-2 rounded-full bg-fg px-5 text-bg transition-opacity hover:opacity-85 ${copied ? 'ca-box' : ''}`}
          >
            <span aria-live="polite">{copied ? 'email copied ✓' : 'copy my email'}</span>
          </button>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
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
      </div>

      <footer className="absolute inset-x-6 bottom-8 flex justify-between gap-6 font-mono text-xs text-muted md:right-30 md:left-14">
        <span className="-ml-2 bg-bg px-2 py-1">
          © {new Date().getFullYear()} {site.name}
        </span>
        <a
          href={contact.source}
          target="_blank"
          rel="noreferrer"
          className="hidden bg-bg px-2 py-1 hover:text-fg sm:inline"
        >
          react + vite · source on github <span className="ca-text">↗</span>
        </a>
      </footer>
    </section>
  )
}
