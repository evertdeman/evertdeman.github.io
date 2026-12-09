import { useEffect, useState } from 'react'
import { AsciiCanvas } from '../components/AsciiCanvas'
import { contact, site } from '../content'

const base = import.meta.env.BASE_URL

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
      className="relative flex min-h-dvh snap-start snap-always flex-col overflow-hidden px-6 pt-28 pb-[calc(var(--wave-h)*0.6)] [--wave-h:clamp(280px,48dvh,560px)] md:pr-30 md:pl-14 md:pt-[clamp(96px,14dvh,128px)]"
    >
      <AsciiCanvas
        scene="wave"
        speed={site.asciiSpeed}
        ripples={false}
        maxCells={9000}
        chroma
        className="absolute bottom-0 left-0 block h-[calc(var(--wave-h)*2)] w-full"
      />

      <div className="relative grid flex-1 content-center items-center gap-6 md:grid-cols-[1fr_auto] md:gap-12">
        <div className="flex flex-col gap-6">
          <p className="m-0 flex items-start gap-2.5 font-mono text-[13px] leading-5 text-muted">
            <span aria-hidden="true" className="mt-[7px] size-1.5 shrink-0 rounded-full bg-emerald-500" />
            <span>
              {contact.eyebrow.place}
              <span className="hidden sm:inline"> · {contact.eyebrow.role}</span>
            </span>
          </p>
          <h2
            id="contact-title"
            className="ca-text m-0 font-display [--ca-scale:0.7] text-[clamp(52px,7vw,104px)] leading-[0.92] font-light tracking-[-0.025em]"
          >
            {contact.heading.text} <span className="ca-smear [--ca-scale:1.6]">{contact.heading.lastWord}</span>
          </h2>
          <p className="m-0 max-w-[760px] text-[17px] leading-relaxed text-muted md:text-[19px]">{contact.intro}</p>
          <div className="flex flex-wrap items-center gap-2.5 font-mono text-[14px]">
            <button
              type="button"
              onClick={copy}
              className={`flex h-13 min-w-[200px] cursor-pointer items-center justify-center gap-2 rounded-full bg-fg px-6 text-bg transition-opacity hover:opacity-85 ${copied ? 'ca-box' : ''}`}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {copied ? (
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                ) : (
                  <>
                    <rect x="9" y="9" width="11" height="11" rx="2" />
                    <path d="M5 15V6a2 2 0 0 1 2-2h8" />
                  </>
                )}
              </svg>
              <span aria-live="polite">{copied ? 'email copied' : 'copy my email'}</span>
            </button>
            <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
              {contact.links.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-13 items-center gap-2 rounded-full border border-line bg-bg px-5 text-fg transition-colors hover:border-dim"
                  >
                    {l.label} <span className="ca-text">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="group order-first aspect-[4/5] h-36 justify-self-start overflow-hidden rounded-xl border border-line md:order-none md:mr-12 md:h-[clamp(260px,52dvh,560px)]">
          <img
            src={`${base}portrait-480.webp`}
            srcSet={`${base}portrait-480.webp 480w, ${base}portrait-960.webp 960w`}
            sizes="(min-width: 768px) min(42vh, 448px), 116px"
            width={448}
            height={560}
            alt={site.fullName}
            className="block size-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
          />
        </div>
      </div>

      <footer className="absolute inset-x-6 bottom-8 flex justify-between gap-6 font-mono text-xs text-muted md:right-30 md:left-14">
        <span className="-ml-2 bg-bg px-2 py-1">
          © {new Date().getFullYear()} {site.fullName}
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
